// A deliberately small drawing fixture. Paths use absolute M L Q C Z, one contour.
// Draw commands are transient. Nothing here defines a future DSJ document.
export const line = (x, y, u, v) => `M${x} ${y}L${u} ${v}`
export const rect = (x, y, w, h, r = 0) =>
  `M${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`
export const oval = (x, y, r, h = r) => {
  const a = r * 0.55228475,
    b = h * 0.55228475
  return `M${x + r} ${y}C${x + r} ${y + b} ${x + a} ${y + h} ${x} ${y + h}C${x - a} ${y + h} ${x - r} ${y + b} ${x - r} ${y}C${x - r} ${y - b} ${x - a} ${y - h} ${x} ${y - h}C${x + a} ${y - h} ${x + r} ${y - b} ${x + r} ${y}Z`
}
export const blade = 'M-4 -7Q-1 -26 17 -24Q6 -19 7 -4L-4 -7Z'
export const grad = (x, y, u, v, ...colors) => ({ from: [x, y], to: [u, v], colors })
export const origin = { x: 0, y: 0, s: 1, a: 0 }

export function pen(backend) {
  let transform = origin
  function at(x, y, s, a, draw) {
    const old = transform,
      c = Math.cos(old.a) * old.s,
      d = Math.sin(old.a) * old.s
    transform = { x: old.x + x * c - y * d, y: old.y + x * d + y * c, s: s * old.s, a: a + old.a }
    draw()
    transform = old
  }
  function path(d, fill, stroke, width = 1, dash) {
    if (fill) backend.path(transform, d, fill, 0)
    if (stroke) backend.path(transform, d, stroke, width, dash)
  }
  function face(id, ink, angle) {
    if (backend.face) return backend.face(transform, id, ink, angle)
    for (let i = 0; i < 6; i++) at(0, 0, 1, angle + (i * Math.PI) / 3, () => path(blade, ink))
  }
  return {
    at,
    path,
    face,
    clip: (d, draw) => backend.clip(transform, d, draw),
    stroke: (d, color, width, dash) => path(d, null, color, width, dash),
    text: (x, y, str, size, color, weight = 500, align = 'left') =>
      backend.text(transform, x, y, String(str), size, color, weight, align),
  }
}

// Frame-local reachability bounds the lifetime of transient paths and paragraphs.
export function cache(create, release = () => {}) {
  const values = new Map(),
    used = new Set()
  function get(key, ...args) {
    used.add(key)
    if (!values.has(key)) values.set(key, create(key, ...args))
    return values.get(key)
  }
  function sweep(all = false) {
    for (const [key, value] of values)
      if (all || !used.has(key)) {
        release(value)
        values.delete(key)
      }
    used.clear()
  }
  return { get, sweep, size: () => values.size }
}

export function canvas2d(canvas) {
  const c = canvas.getContext('2d')
  const paths = cache((d) => new Path2D(d))
  function local({ x, y, s, a }) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.rotate(a)
  }
  function paint(ink) {
    if (typeof ink === 'string') return ink
    const g = c.createLinearGradient(...ink.from, ...ink.to)
    ink.colors.forEach((color, i) => g.addColorStop(i / (ink.colors.length - 1), color))
    return g
  }
  function path(t, d, ink, width, dash) {
    local(t)
    if (width) {
      c.strokeStyle = paint(ink)
      c.lineWidth = width
      if (dash) {
        c.setLineDash(dash.slice(0, 2))
        c.lineDashOffset = -dash[2]
      }
      c.stroke(paths.get(d))
    } else {
      c.fillStyle = paint(ink)
      c.fill(paths.get(d))
    }
    c.restore()
  }
  function text(t, x, y, str, size, color, weight, align) {
    local(t)
    c.font = `${weight} ${size}px Water, sans-serif`
    c.textAlign = align
    c.fillStyle = color
    c.fillText(str, x, y)
    const w = c.measureText(str).width
    c.restore()
    return w
  }
  return {
    path,
    text,
    clip(t, d, draw) {
      const m = c.getTransform()
      local(t)
      c.clip(paths.get(d))
      c.setTransform(m)
      draw()
      c.restore()
    },
    begin({ x, y, k }) {
      c.resetTransform()
      c.clearRect(0, 0, canvas.width, canvas.height)
      c.setTransform(k, 0, 0, k, -x * k, -y * k)
      c.lineCap = c.lineJoin = 'round'
    },
    end: () => paths.sweep(),
    dispose: () => paths.sweep(true),
    stats: () => ({ paths: paths.size() }),
  }
}
