import { cache } from './drawing.mjs'

let library, sharedFonts
export async function skia(canvas, font, freshFont, policy) {
  const root = './node_modules/canvaskit-wasm/bin/'
  library ??= (async () => {
    const s = document.createElement('script')
    s.src = root + 'canvaskit.js'
    const loaded = new Promise((ok, fail) => {
      s.onload = ok
      s.onerror = () => fail(Error('CanvasKit unavailable'))
    })
    document.head.append(s)
    await loaded
    return CanvasKitInit({ locateFile: (file) => root + file })
  })()
  const K = await library
  const handle = K.GetWebGLContext(canvas, { majorVersion: 2, alpha: 1, antialias: 1, stencil: 8 })
  const gl = handle && canvas.getContext('webgl2')
  if (!gl) {
    if (handle) K.deleteContext(handle)
    throw Error('CanvasKit needs WebGL2')
  }
  const gr = K.MakeWebGLContext(handle)
  const surface = gr && K.MakeOnScreenGLSurface(gr, canvas.width, canvas.height, K.ColorSpace.SRGB)
  if (!surface?.reportBackendTypeIsGPU()) {
    surface?.delete()
    gr?.delete()
    K.deleteContext(handle)
    throw Error('CanvasKit GL surface unavailable')
  }
  const c = surface.getCanvas(),
    p = new K.Paint()
  p.setAntiAlias(true)
  p.setStrokeCap(K.StrokeCap.Round)
  p.setStrokeJoin(K.StrokeJoin.Round)
  const del = (v) => v.delete()
  const paths = cache((d) => K.Path.MakeFromSVGString(d), del)
  const colors = cache((ink) => K.parseColorString(ink))
  function register() {
    const provider = K.TypefaceFontProvider.Make()
    provider.registerFont(font.slice(0), 'Water')
    return provider
  }
  // One immutable font for this page. The lifecycle control deliberately re-registers.
  const fonts = freshFont ? register() : (sharedFonts ??= register())
  function shape(str, size, ink, weight) {
    const style = new K.ParagraphStyle({
      textStyle: {
        fontFamilies: ['Water'],
        fontSize: size,
        color: colors.get(ink),
        locale: 'zh-CN',
        fontVariations: policy === 'plain' ? [] : [{ axis: 'wght', value: weight }],
      },
    })
    const builder = K.ParagraphBuilder.MakeFromFontProvider(style, fonts)
    builder.addText(str)
    const para = builder.build()
    builder.delete()
    para.layout(2400)
    return para
  }
  const paragraphs = cache((_, ...args) => shape(...args), del)
  // Fixture only. Preserve whole Chinese runs and cache the individual tabular
  // digits of changing readouts. Do not split arbitrary locale-sensitive strings.
  const table = new Map()
  function entry(str, size, color, weight) {
    const key = [size, weight, color, str].join('/')
    if (policy !== 'runs') return paragraphs.get(key, str, size, color, weight)
    if (!table.has(key)) {
      if (table.size === 256) {
        const oldest = table.keys().next().value
        table.get(oldest).delete()
        table.delete(oldest)
      }
      table.set(key, shape(str, size, color, weight))
    }
    const para = table.get(key)
    table.delete(key)
    table.set(key, para)
    return para
  }
  const shaders = cache(
    (_, g) =>
      K.Shader.MakeLinearGradient(
        g.from,
        g.to,
        g.colors.map((ink) => colors.get(ink)),
        null,
        K.TileMode.Clamp,
      ),
    del,
  )
  function local({ x, y, s, a }) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    if (a) c.rotate((a * 180) / Math.PI, 0, 0)
  }
  function path(t, d, ink, width, dash) {
    local(t)
    if (typeof ink === 'string') p.setColor(colors.get(ink))
    else {
      p.setColor(K.WHITE)
      p.setShader(shaders.get(JSON.stringify(ink), ink))
    }
    p.setStyle(width ? K.PaintStyle.Stroke : K.PaintStyle.Fill)
    if (width) p.setStrokeWidth(width)
    if (dash) {
      const effect = K.PathEffect.MakeDash(dash.slice(0, 2), -dash[2])
      p.setPathEffect(effect)
      effect.delete()
    }
    c.drawPath(paths.get(d), p)
    if (dash) p.setPathEffect(null)
    if (typeof ink !== 'string') p.setShader(null)
    c.restore()
  }
  function text(t, x, y, str, size, color, weight, align) {
    const parts = policy === 'runs' ? str.split(/( *[0-9])/).filter(Boolean) : [str]
    const runs = parts.map((part) => entry(part, size, color, weight))
    const w = runs.reduce((n, v) => n + v.getLongestLine(), 0)
    local(t)
    x -= align === 'left' ? 0 : align === 'center' ? w / 2 : w
    for (const para of runs) {
      c.drawParagraph(para, x, y - para.getAlphabeticBaseline())
      x += para.getLongestLine()
    }
    c.restore()
    return w
  }
  const caches = [paths, shaders, paragraphs, colors]
  return {
    path,
    text,
    gl,
    clip(t, d, draw) {
      local(t)
      c.clipPath(paths.get(d), K.ClipOp.Intersect, true)
      if (t.a) c.rotate((-t.a * 180) / Math.PI, 0, 0)
      c.scale(1 / t.s, 1 / t.s)
      c.translate(-t.x, -t.y)
      draw()
      c.restore()
    },
    begin({ x, y, k }) {
      c.clear(K.TRANSPARENT)
      c.save()
      c.scale(k, k)
      c.translate(-x, -y)
    },
    end() {
      c.restore()
      surface.flush()
      caches.forEach((v) => v.sweep())
    },
    stats: () => ({
      paths: paths.size(),
      paragraphs: paragraphs.size() + table.size,
      wasmBytes: K.HEAPU8.byteLength,
    }),
    dispose() {
      caches.forEach((v) => v.sweep(true))
      for (const para of table.values()) para.delete()
      table.clear()
      p.delete()
      if (freshFont) fonts.delete()
      surface.delete()
      gr.delete()
      K.deleteContext(handle)
    },
  }
}
