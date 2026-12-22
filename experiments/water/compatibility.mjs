// Explicitly exercise the capability boundary with browser acceleration unavailable.
import { chromium, firefox } from 'playwright'
import { serve } from './server.mjs'
import { writeFile } from 'node:fs/promises'
import { PNG } from 'pngjs'
import assert from 'node:assert/strict'
const server = await serve()
const results = []
async function check(engine, options, modes) {
  const browser = await engine.launch(options)
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    for (const mode of modes) {
      await page.goto(server.url + '/?mode=' + mode + '&t=5.25')
      await page.waitForFunction(() => window.lab || window.failure)
      const r = await page.evaluate(() => {
        if (window.failure) return { failure: window.failure }
        const v = lab.render(5.25)
        return {
          measurement: v.pumps[0].flow.value,
          total: v.total,
          pressure: v.pumps[0].pressure,
          flags: lab.stats(),
        }
      })
      const item = { engine: engine.name(), browser: browser.version(), mode, ...r }
      results.push(item)
      if (['canvas', 'reduced'].includes(mode)) {
        assert.equal(r.measurement, null)
        assert.equal(r.total, null)
        assert.equal(r.pressure, 0.27)
        const frame = await page.screenshot({ path: 'output/' + engine.name() + '-' + mode + '.png' })
        item.colors = new Set(new Uint32Array(PNG.sync.read(frame).data.buffer)).size
        assert.ok(item.colors > 100)
      } else {
        assert.ok(r.failure)
        if (mode === 'space') await page.screenshot({ path: 'output/unsupported.png' })
      }
    }
  } finally {
    await browser.close()
  }
}
try {
  await check(chromium, { executablePath: process.env.CHROMIUM, args: ['--disable-webgl'] }, [
    'kit',
    'three',
    'space',
    'canvas',
    'reduced',
  ])
  if (process.argv.includes('--firefox'))
    await check(firefox, { executablePath: process.env.FIREFOX }, ['canvas', 'reduced'])
  console.log(results)
  await writeFile('output/compatibility.json', JSON.stringify(results, null, 2) + '\n')
} finally {
  server.close()
}
