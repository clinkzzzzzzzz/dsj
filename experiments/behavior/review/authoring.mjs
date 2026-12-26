// Drive the local two-drawing page, including a real download and a clean context.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const { chromium } = createRequire(new URL('../../water/package.json', import.meta.url))('playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
const errors = []
async function open() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 810 } })
  page.setDefaultTimeout(4000)
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(new URL('authoring.html', import.meta.url).href)
  return page
}
const level = async (page, id) => Number(await page.getAttribute('#' + id, 'opacity'))
try {
  const page = await open()
  await page.click('#togglePump')
  await page.click('#togglePump')
  assert.equal(await level(page, 'halo'), 0.75)
  await page.click('#extract')
  assert.equal(await level(page, 'halo'), 0.75)
  await page.click('#undo')
  assert.equal(await page.inputValue('#source'), '')
  assert.equal(await page.textContent('#pumpState'), 'Local')
  await page.click('#extract')
  const saving = page.waitForEvent('download')
  await page.click('#save')
  const downloaded = await saving
  const text = await readFile(await downloaded.path(), 'utf8')
  assert.equal(text, await page.inputValue('#source'))
  assert.doesNotMatch(text, /P-101|list.find|halo|XV-04/)
  await page.click('#adoptValve')
  assert.equal(await level(page, 'underline'), 0.25)
  if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE, fullPage: true })
  console.log('Chromium', browser.version(), '· after extraction, pump 75% and valve 25%')
  await page.fill('#valveDuration', '3')
  await page.press('#valveDuration', 'Tab')
  assert.equal(await level(page, 'underline'), 0.5)
  assert.equal(await level(page, 'halo'), 0.75)
  assert.equal(await page.inputValue('#source'), text)
  await page.click('#undo')
  assert.equal(await level(page, 'underline'), 0.25)

  await page.check('#valveAgain')
  assert.equal(await level(page, 'underline'), 0.75)
  await page.press('#time', 'End')
  assert.equal(await level(page, 'halo'), 0)
  assert.equal(await level(page, 'underline'), 0)
  await page.press('#time', 'Home')
  for (let i = 0; i < 6; i++) await page.press('#time', 'ArrowRight')
  assert.equal(await level(page, 'halo'), 0.75)
  const update = JSON.parse(text)
  update.fade.repeat = 'ignore while active'
  await page.fill('#source', JSON.stringify(update))
  await page.click('#adoptValve')
  assert.match(await page.textContent('#status'), /new number/)
  update.revision++
  await page.fill('#source', JSON.stringify(update))
  await page.click('#adoptValve')
  assert.equal(await level(page, 'halo'), 0.75)
  assert.equal(await level(page, 'underline'), 0.25)
  assert.equal(await page.textContent('#pumpState'), 'r1')
  assert.equal(await page.textContent('#valveState'), 'r2')
  console.log('Same Find history · pump r1 75% and valve r2 25%')
  await page.close()

  const fresh = await open()
  await fresh.click('#togglePump')
  await fresh.fill('#source', text)
  await fresh.click('#adoptValve')
  assert.equal(await level(fresh, 'underline'), 0.25)
  assert.equal(await fresh.textContent('#pumpState'), 'No fade')
  const curve = JSON.parse(text)
  curve.revision = 3
  curve.fade.power = 2
  const advanced = JSON.stringify(curve, null, 4)
  await fresh.fill('#source', advanced)
  await fresh.click('#adoptValve')
  assert.equal(await level(fresh, 'underline'), 0.0625)
  await fresh.fill('#valveDuration', '3')
  await fresh.press('#valveDuration', 'Tab')
  assert.equal(await level(fresh, 'underline'), 0.25)
  assert.equal(await fresh.inputValue('#source'), advanced)
  await fresh.click('#inherit')
  assert.equal(await level(fresh, 'underline'), 0.0625)
  await fresh.fill('#source', advanced.replace('power fade v1', 'unavailable filter'))
  await fresh.click('#adoptValve')
  assert.match(await fresh.textContent('#status'), /new number/)
  curve.revision = 4
  curve.requires = 'unavailable filter'
  await fresh.fill('#source', JSON.stringify(curve))
  await fresh.click('#adoptValve')
  assert.match(await fresh.textContent('#status'), /unavailable/)
  assert.equal(await level(fresh, 'underline'), 0.0625)
  assert.deepEqual(errors, [])
  console.log('Fresh context · imported text, preserved power curve and refused unsupported revision')
} finally {
  await browser.close()
}
