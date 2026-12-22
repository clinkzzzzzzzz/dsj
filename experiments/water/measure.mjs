import { writeFile } from 'node:fs/promises'
import { launch } from './browser.mjs'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'

const hardware = process.argv.includes('--vulkan')
const h = await launch(hardware)
const runs = process.argv.includes('--runs')
const profile = (hardware ? 'vulkan' : 'default') + (runs ? '-runs' : '')
const text = runs ? 'runs' : 'whole'
const data = {
  browser: h.browser.version(),
  node: process.version,
  profile,
  runs: [],
  lifetime: {},
  latency: {},
}
const csv = ['pass,mode,load,i,draw,callbackMs,syncMs,glMs']
const round = (x) => Math.round(x * 1000) / 1000
function stats(values) {
  values = values.filter((x) => x !== null).sort((a, b) => a - b)
  const q = (p) => values[Math.ceil(p * values.length) - 1]
  return values.length ? [values.length, q(0.5), q(0.95), q(1)] : null
}
async function backend(page) {
  return page.evaluate(async () => {
    const a = await navigator.gpu?.requestAdapter()
    const gl = lab.gl ?? document.createElement('canvas').getContext('webgl2')
    const ext = gl?.getExtension('WEBGL_debug_renderer_info')
    return {
      renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unreported',
      samples: gl?.getParameter(gl.SAMPLES),
      timer: !!gl?.getExtension('EXT_disjoint_timer_query_webgl2'),
      adapter: a ? [a.info.vendor, a.info.architecture, a.info.isFallbackAdapter] : null,
    }
  })
}
// Kept inside the page. Avoid screenshots, automation callbacks and blocking
// readback while measuring. Collect timer results after the last callback.
async function series({ load, count }) {
  const gl = lab.gl,
    ext = gl?.getExtension('EXT_disjoint_timer_query_webgl2')
  const next = () => new Promise(requestAnimationFrame)
  const samples = [],
    queries = []
  const precision = (x) => Math.round(x * 1000) / 1000
  let last = await next()
  if (ext) gl.getParameter(ext.GPU_DISJOINT_EXT)
  for (let i = -20; i < count; i++) {
    const now = await next()
    const draw = load === 'static' ? i < 0 : load !== 'sparse' || i % 10 === 0
    const query = ext && draw && i >= 0 ? gl.createQuery() : null
    if (query) {
      queries.push([i, query])
      gl.beginQuery(ext.TIME_ELAPSED_EXT, query)
    }
    const start = performance.now()
    if (draw) {
      if (load === 'edit') {
        lab.work.tangent[1] = 741 + 60 * Math.sin(i * 0.2)
        lab.work.pumps[0].x = 610 + 18 * Math.sin(i * 0.16)
      }
      const t = load === 'static' || load === 'sparse' ? 1.25 : (((i + count) % count) * 12) / count
      lab.render(t, load, i / 10)
    }
    const sync = performance.now() - start
    if (query) gl.endQuery(ext.TIME_ELAPSED_EXT)
    if (i >= 0) samples.push([i, Number(draw), precision(now - last), precision(sync), null])
    last = now
  }
  const deadline = performance.now() + 5000
  while (
    queries.length &&
    !gl.getQueryParameter(queries.at(-1)[1], gl.QUERY_RESULT_AVAILABLE) &&
    performance.now() < deadline
  )
    await next()
  const disjoint = ext && gl.getParameter(ext.GPU_DISJOINT_EXT)
  for (const [i, q] of queries) {
    if (!disjoint && gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE))
      samples[i][4] = precision(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6)
    gl.deleteQuery(q)
  }
  if (gl && gl.getError() !== gl.NO_ERROR) throw Error('GL error in ' + load)
  return { samples, resources: lab.stats(), disjoint: !!disjoint }
}
async function heap(cdp) {
  const { usedSize, backingStorageSize } = await cdp.send('Runtime.getHeapUsage')
  return [round(usedSize / 2 ** 20), round(backingStorageSize / 2 ** 20)]
}
async function run(mode, load, pass) {
  const page = await h.open(mode, 1280, 1, { text })
  const device = await backend(page)
  if (hardware) assert.doesNotMatch(device.renderer, /swiftshader|llvmpipe|unreported/i)
  const cdp = await page.context().newCDPSession(page)
  const { samples, resources, disjoint } = await page.evaluate(series, { load, count: hardware ? 90 : 36 })
  const memory = await heap(cdp)
  for (const row of samples) csv.push([pass, mode, load, ...row].join(','))
  const summary = {
    pass,
    mode,
    load,
    device,
    resources,
    disjoint,
    memory,
    callback: stats(samples.map((s) => s[2])),
    long: samples.filter((s) => s[2] > 33.5).length,
    sync: stats(samples.filter((s) => s[1]).map((s) => s[3])),
    gpu: stats(samples.map((s) => s[4])),
  }
  data.runs.push(summary)
  console.log(pass, mode, load, ...['callback', 'long', 'sync', 'gpu'].map((k) => summary[k]))
  // End frame outside the timed region, retained locally for visual checks.
  if (!pass) await page.screenshot({ path: 'output/' + [profile, mode, load].join('-') + '.png' })
  await page.close()
}
function pixels(a, b) {
  const x = PNG.sync.read(a).data,
    y = PNG.sync.read(b).data
  let d = 0
  for (let i = 0; i < x.length; i += 4)
    if (Math.max(...[0, 1, 2].map((j) => Math.abs(x[i + j] - y[i + j]))) > 32) d++
  return d
}
async function lifecycle(mode, freshFont = false) {
  const page = await h.open(mode, 1280, 1, freshFont ? { freshFont: 1, text } : { text })
  const cdp = await page.context().newCDPSession(page)
  const result = (data.lifetime[freshFont ? 'kit-fresh' : mode] = { cycles: [] })
  await page.evaluate(() => {
    lab.work.pumps[0].x = 623
    lab.work.outletY = 0.8
    lab.render(7.5)
  })
  const base = await page.screenshot()
  for (let i = 0; i < 6; i++) {
    const cost = await page.evaluate(async () => {
      const start = performance.now()
      lab.dispose()
      const stop = performance.now()
      await lab.mount()
      return [stop - start, performance.now() - stop]
    })
    const diff = pixels(base, await page.screenshot())
    await cdp.send('HeapProfiler.collectGarbage')
    result.cycles.push({
      ms: cost.map(round),
      diff,
      heap: await heap(cdp),
      resources: await page.evaluate(() => lab.stats()),
    })
  }
  if (await page.evaluate(() => !!lab.gl?.getExtension('WEBGL_lose_context'))) {
    await page.evaluate(() => lab.gl.getExtension('WEBGL_lose_context').loseContext())
    await page.waitForFunction(() => lab.lost)
    result.withdrawn = await page.evaluate(
      () => getComputedStyle(document.getElementById('stage')).visibility === 'hidden',
    )
    await page.evaluate(async () => {
      lab.dispose()
      await lab.mount()
    })
    result.afterLoss = pixels(base, await page.screenshot())
  }
  console.log(
    'rebuild',
    mode,
    result.cycles.map((c) => c.diff),
    result.afterLoss,
  )
  await page.close()
}
async function latency(mode) {
  const page = await h.open(mode, 1280, 1, { text })
  const output = (data.latency[mode] = { data: [], pointer: [] })
  const render = (t) =>
    page.evaluate((t) => {
      lab.render(t)
    }, t)
  const refs = []
  for (const t of [5, 6]) {
    await render(t)
    await page.waitForTimeout(150)
    refs.push(await page.screenshot())
  }
  output.separation = pixels(...refs)
  for (let i = 0; i < 8; i++) {
    const start = performance.now()
    await render(5 + (i % 2))
    const shot = await page.screenshot()
    output.data.push([round(performance.now() - start), pixels(refs[i % 2], shot)])
  }
  if (mode !== 'space') {
    await page.evaluate(() => {
      const stage = document.getElementById('stage')
      window.samples = []
      stage.addEventListener(
        'pointerdown',
        (e) => {
          const start = performance.now()
          window.samples.push([start - e.timeStamp, start])
        },
        true,
      )
      stage.addEventListener('pointerdown', () => {
        const row = window.samples.at(-1)
        row[1] = performance.now() - row[1]
      })
    })
    for (let i = 0; i < 8; i++) await page.mouse.click(488, (282 + 188 * (i % 3)) * 0.8)
    output.pointer = await page.evaluate(() =>
      window.samples.map((a) => a.map((x) => Math.round(x * 100) / 100)),
    )
  }
  console.log(
    'capture',
    mode,
    stats(output.data.map((a) => a[0])),
    output.data.map((a) => a[1]),
  )
  await page.close()
}
try {
  const cdp = await h.browser.newBrowserCDPSession()
  const { gpu } = await cdp.send('SystemInfo.getInfo')
  data.features = gpu.featureStatus
  const list = (runs ? ['kit'] : ['canvas', 'kit', 'three']).flatMap((m) =>
    (hardware ? ['static', 'sparse', 'dense', 'edit', 'repeat'] : ['dense']).map((l) => [m, l]),
  )
  if (!runs) list.push(['space', 'effects'])
  if (hardware) list.push(['layer', 'effects'])
  for (let pass = 0; pass < (hardware ? 2 : 1); pass++) {
    for (const [mode, load] of pass ? [...list].reverse() : list) await run(mode, load, pass)
  }
  if (hardware) {
    if (!runs) await lifecycle('kit', true)
    for (const mode of runs ? ['kit'] : ['canvas', 'kit', 'three', 'space']) {
      await latency(mode)
      await lifecycle(mode)
    }
  }
} finally {
  await writeFile('output/' + profile + '.csv', csv.join('\n') + '\n')
  await writeFile('output/' + profile + '.json', JSON.stringify(data, null, 2) + '\n')
  await h.close()
}
