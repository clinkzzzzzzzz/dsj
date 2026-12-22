// Focused transition and surface probe. Separate from both works and their timings.
// Retain the station colors, dimensions, two placements and rotating crossed bars.
import { launch } from './browser.mjs'
import { writeFile } from 'node:fs/promises'
import { PNG } from 'pngjs'

const h = await launch(process.argv.includes('--vulkan'))
const runs = []
async function probe(width, forceWebGL, kind) {
  const height = width * 0.4
  const page = await h.browser.newPage({ viewport: { width, height } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(h.url + '/index.html?mode=canvas&t=1')
  await page.waitForFunction(() => window.lab)
  const device = await page.evaluate(
    async ({ width, height, forceWebGL, kind }) => {
      document.body.replaceChildren()
      const T = await import('./node_modules/three/build/three.webgpu.js')
      const probe = document.createElement('canvas').getContext('webgl2')
      const renderer = probe.getParameter(
        probe.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
      )
      const a = await navigator.gpu?.requestAdapter()
      if (!forceWebGL && !a) return { renderer, unavailable: true }
      const r = new T.WebGPURenderer({ antialias: true, forceWebGL })
      r.setSize(width, height)
      document.body.append(r.domElement)
      await r.init()
      const backend = r.backend.isWebGPUBackend ? 'WebGPU' : r.backend.isWebGLBackend ? 'WebGL2' : 'other'
      if (backend !== (forceWebGL ? 'WebGL2' : 'WebGPU')) throw Error('Unexpected backend ' + backend)
      const info = r.backend.device?.adapterInfo
      const scene = new T.Scene(),
        camera = new T.OrthographicCamera(0, width, height, 0, 0.1, 100)
      camera.position.z = 10
      scene.background = new T.Color('#0b192a')
      const plane = new T.PlaneGeometry(56, 12)
      const materials = []
      function rotor(x, tint) {
        const color = T.TSL.uniform(new T.Color(tint))
        const m = kind === 'uniform' ? new T.MeshBasicNodeMaterial() : new T.MeshBasicMaterial()
        if (kind === 'uniform') m.colorNode = color
        else m.color.set(tint)
        materials.push(m)
        const group = new T.Group()
        for (let i = 0; i < 2; i++) {
          const bar = new T.Mesh(plane, m)
          bar.rotation.z = (i * Math.PI) / 2
          group.add(bar)
        }
        group.position.set(x, height / 2, 1)
        scene.add(group)
        return (value, angle) => {
          group.rotation.z = angle
          if (kind === 'uniform') color.value.set(value)
          else m.color.set(value)
        }
      }
      const left = rotor(76, '#67fbd2'),
        right = rotor(676, '#4ec4ff')
      window.draw = (lost) => {
        left(lost ? '#f1b454' : '#67fbd2', (32 * 2 * Math.PI) / 60)
        right('#4ec4ff', ((lost ? -64 : -48) * Math.PI) / 60)
        r.render(scene, camera)
      }
      window.drop = async () => {
        const dev = r.backend.device
        plane.dispose()
        materials.forEach((m) => m.dispose())
        r.dispose()
        if (dev) {
          dev.destroy()
          return (await dev.lost).reason
        }
      }
      window.draw(true)
      return {
        renderer,
        backend,
        adapter: info ? [info.vendor, info.architecture, info.isFallbackAdapter] : null,
      }
    },
    { width, height, forceWebGL, kind },
  )
  const result = { width, height, forceWebGL, kind, device, errors, samples: [] }
  if (!device.unavailable) {
    await page.waitForTimeout(350)
    for (const lost of [true, false, true, false, true, false]) {
      await page.evaluate((b) => window.draw(b), lost)
      await page.waitForTimeout(150)
      const png = await page.screenshot()
      const { data } = PNG.sync.read(png)
      const near = (x, y, r, g, b) => {
        const n = 4 * (width * y + x)
        return Math.max(Math.abs(data[n] - r), Math.abs(data[n + 1] - g), Math.abs(data[n + 2] - b)) < 12
      }
      let amber = 0,
        green = 0,
        blue = 0,
        background = 0
      for (let x = 0; x < width; x++)
        for (let y = 0; y < height; y++) {
          if (x < 140 && near(x, y, 241, 180, 84)) amber++
          if (x < 140 && near(x, y, 103, 251, 210)) green++
          if (x > 600 && near(x, y, 78, 196, 255)) blue++
          if (near(x, y, 11, 25, 42)) background++
        }
      const expected =
        (lost ? amber : green) > 900 &&
        (lost ? green : amber) === 0 &&
        blue > 900 &&
        background > width * height - 4000
      if (!expected)
        await writeFile(
          'output/rotor-' + [width, device.backend, kind, result.samples.length].join('-') + '.png',
          png,
        )
      result.samples.push({ lost, amber, green, blue, background, expected })
    }
    result.loss = await page.evaluate(() => window.drop())
  }
  console.log(
    width,
    kind,
    device,
    result.samples.map((s) => s.expected),
    errors,
  )
  runs.push(result)
  await page.close()
}
try {
  for (const width of [1200, 1280])
    for (const force of [true, false])
      for (const kind of ['basic', 'uniform']) await probe(width, force, kind)
  await writeFile('output/rotor.json', JSON.stringify(runs, null, 2) + '\n')
} finally {
  await h.close()
}
