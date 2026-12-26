import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { entry, east, west, original, revised, generate, prepare, open } from './handoff.mjs'
import { sample, replay } from '../language/replay.mjs'
import { pumps } from './projection.mjs'

const { chromium } = createRequire(new URL('../water/package.json', import.meta.url))('playwright')
const hosts = {
  plain: `
    import { exercise, mount } from './panel.mjs'
    let close
    exercise((delivery, host) => {
      close?.()
      close = mount(document.querySelector('main'), delivery, host)
    }, () => close())
  `,
  react: `
    import { exercise, mount } from './panel.mjs'
    import { StrictMode, createElement as h, useEffect, useRef } from 'react'
    import { createRoot } from 'react-dom/client'
    import { flushSync } from 'react-dom'
    const root = createRoot(document.querySelector('main'))
    function Slot({ delivery, host }) {
      const el = useRef()
      useEffect(() => mount(el.current, delivery, host), [delivery, host])
      return h('section', {ref: el})
    }
    exercise((delivery, host, key) => {
      flushSync(() => root.render(h(StrictMode, null, h(Slot, {delivery, host, key}))))
    }, () => root.unmount())
  `,
}
const assets = new Map()
for (const [id, contents] of Object.entries(hosts)) {
  const bundle = await build({
    stdin: { contents, resolveDir: fileURLToPath(new URL('.', import.meta.url)) },
    bundle: true, format: 'esm', write: false, external: ['/installed.mjs', '/revised.mjs'],
    define: { 'process.env.NODE_ENV': '"development"' }, metafile: true,
  })
  assert.ok(Object.keys(bundle.metafile.inputs).every(p => !/check\.mjs|read\.mjs|acorn|handoff/.test(p)))
  assets.set('/' + id + '.mjs', bundle.outputFiles[0].text)
}
const a = prepare(original), b = prepare(revised)
assets.set('/revised.mjs', generate(b))

const requests = []
const server = createServer(({ url }, res) => {
  requests.push(url)
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'")
  if (assets.has(url)) {
    res.setHeader('Content-Type', 'text/javascript')
    res.end(assets.get(url))
  } else if (url === '/plain' || url === '/react') {
    res.setHeader('Content-Type', 'text/html; charset=UTF-8')
    res.end(`<!doctype html><meta charset="utf-8"><title>DSJ · Handoff trial</title>
      <link rel="stylesheet" href="/trial.css"><script type="module" src="${url}.mjs"></script>
      <header>DSJ &nbsp; / &nbsp; SHAFT INSPECTION <b>SIMULATION</b></header>
      <h1>Treatment plant</h1><p>Four pumps · ${url.slice(1)} host · reduced view</p>
      <main></main><output></output><footer><small>Choose a file</small><input type="file"></footer>`)
  } else if (url === '/trial.css') {
    res.setHeader('Content-Type', 'text/css')
    res.end(`body { font:16px system-ui; color:#123f42; background:#f0f5f4; max-width:780px; margin:28px auto }
      header { font-weight:700; letter-spacing:2px; font-size:13px } b { float:right; color:#966112 }
      h1 { margin-bottom:4px } p { margin:0 0 24px; color:#456766 }
      main { display:grid; grid-template-columns:1fr 1fr; gap:14px } section {display:contents}
      button { font:inherit; color:inherit; text-align:left; padding:18px; background:white;
        border:1px solid #b3c9c9; border-radius:12px }
      button:focus { outline:3px solid #097673 } button[data-available=false] span { color:#995100 }
      strong { display:block; margin:10px 0 5px; letter-spacing:1px } svg { width:72px; float:left; margin-right:16px }
      output { display:block; background:#123f42; color:white; padding:14px; margin:18px 0 }
      footer { display:flex; justify-content:space-between; align-items:center }`)
  } else res.writeHead(404).end()
})

function panel(page, id) { return page.locator('button[data-pump="' + id + '"]') }
const sampleAt = (page, time, input) => page.evaluate(([t, data]) => window.trial.sample(t, data), [time, input])
const status = page => page.evaluate(() => window.trial.status())
async function upload(page, name, data, expected = name) {
  await page.locator('input').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) })
  await page.waitForFunction(text => document.querySelector('small').textContent === text, expected)
}

async function checkHost(browser, name) {
  const page = await browser.newPage({ viewport: { width: 900, height: 560 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(6000)
  assets.set('/installed.mjs', generate(a))
  requests.length = 0
  await page.goto('http://127.0.0.1:' + server.address().port + '/' + name)
  await page.waitForFunction(() => window.trial)
  const install = id => page.evaluate(n => window.trial.compiled(n), id)
  const input = { ...sample(4), useBackup: true }
  await install(1)
  await sampleAt(page, 0, input)
  assert.match(await panel(page, east).innerText(), /1010 rpm/)
  assets.set('/installed.mjs', generate(b))
  await install(1)
  await sampleAt(page, 0, input)
  assert.match(await panel(page, east).innerText(), /1010 rpm/)
  assert.equal(requests.filter(url => url === '/installed.mjs').length, 1)
  await install(2)
  await sampleAt(page, 0, input)
  assert.match(await panel(page, east).innerText(), /600 rpm/)
  await panel(page, east).click()
  const before = requests.length
  await page.context().setOffline(true)
  await upload(page, 'Original.json', a)
  await sampleAt(page, 0, input)
  assert.match(await panel(page, east).innerText(), /1010 rpm/)
  await upload(page, 'Rewired.json', b)
  const ref = replay(open(revised), entry)
  for (let i = 0; i < 48; i++) {
    const t = i / 4
    const data = { ...sample(Math.floor(t)), useBackup: t < 8 }
    const observed = await sampleAt(page, t, data)
    assert.deepEqual(observed.rows, pumps(ref.step(t, data)))
    if (i === 16) {
      assert.match(await panel(page, east).innerText(), /600 rpm · 55 m³\/h/)
      assert.match(await panel(page, west).innerText(), /1010 rpm · 55 m³\/h/)
      await panel(page, west).focus()
      await page.keyboard.press('Enter')
      await page.evaluate(() => { window.trial.answer(1, 'West · right pump selected'); window.trial.answer(0, 'retired') })
      assert.equal(await page.locator('output').textContent(), 'West · right pump selected')
      if (name === 'react' && process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE })
    }
  }
  const prior = await status(page)
  assert.deepEqual(prior.messages, [east, west].map(id => ({ target: id + '/housing', intent: 'inspect' })))
  await upload(page, 'Unsupported.json', { ...b, requires: ['depth'] },
    'Previous panel retained · Unsupported panel requirements')
  assert.deepEqual(await status(page), prior)
  assert.equal(await page.locator('button').count(), 4)
  assert.equal(requests.length, before)
  await page.evaluate(() => window.trial.unmount())
  const { mounts, stops, observers, generation } = await status(page)
  assert.equal(generation, 5)
  assert.equal(mounts, name === 'plain' ? 5 : 10)
  assert.equal(stops, mounts)
  assert.equal(observers, 0)
  assert.deepEqual(errors, [])
  console.log(name, '· same URL 1010, new URL 600 · offline data 1010 → 600 · 48 frames ·', mounts, 'mounts /', stops, 'stops')
  await page.close()
  if (process.argv.includes('--review')) {
    const { review } = await import('./review/hosts.mjs')
    await review(browser, name, 'http://127.0.0.1:' + server.address().port + '/' + name)
  }
}

server.listen(0, '127.0.0.1')
await once(server, 'listening')
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
  console.log('Chromium', browser.version())
  for (const name of Object.keys(hosts)) await checkHost(browser, name)
} finally {
  await browser?.close()
  server.close()
}
