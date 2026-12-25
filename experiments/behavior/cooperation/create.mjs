// Create the response using controls, with no imported template. Try a second
// route and a different response after moving only the authored rules.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(new URL('../../water/package.json', import.meta.url))('playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
const errors = []
async function open() {
  const page = await browser.newPage({ viewport: { width: 1220, height: 1000 } })
  page.setDefaultTimeout(3500)
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(new URL('workbench.html', import.meta.url).href)
  return page
}
try {
  const page = await open()
  const control = (name, i) => page.getByLabel(name + ' row ' + i, { exact: true })
  const text = () => page.inputValue('#source')
  const at = async seconds => {
    await page.press('#time', 'Home')
    for (let i = 0; i < seconds * 8; i++) await page.press('#time', 'ArrowRight')
    return page.textContent('#reason')
  }
  const numeric = async (name, i, value) => {
    await control(name, i).fill(String(value))
    await control(name, i).press('Tab')
  }
  async function add(run, fault, output, action, level, seconds) {
    await page.click('#add')
    const row = await page.locator('#rules tr').count()
    for (const [key, value] of Object.entries({ Run: run, Fault: fault, Output: output, Action: action })) {
      if (await control(key, row).inputValue() !== value) await control(key, row).selectOption(value)
    }
    if (level !== undefined) await numeric('Level', row, level)
    if (seconds !== undefined) await numeric('Seconds', row, seconds)
  }

  assert.equal(await page.locator('#rules tr').count(), 0)
  await add('on', '*', 'travel', 'approach', 1, 2)
  await add('off', 'off', 'travel', 'approach', 0)
  await add('?', 'off', 'travel', 'unknown')
  await add('*', 'on', 'travel', 'set', 0)
  await add('*', '?', 'travel', 'unknown')
  assert.match(await page.textContent('#checks'), /on · on · overlap 1 \+ 4/)
  assert.match(await at(6), /3 s · travel · on · on · overlap/)
  await control('Fault', 1).selectOption('off')
  await add('*', 'on', 'light', 'pulse', 1, 1)
  await add('*', 'off', 'light', 'set', 0)
  await add('*', '?', 'light', 'unknown')
  assert.match(await page.textContent('#checks'), /All 9/)
  assert.match(await at(2), /0.500 from row 2/)
  assert.match(await at(2.25), /0.250 from row 1/)
  assert.match(await at(3), /0.000 from row 4.*\n.*0.6719.*\n.*1.000 from row 6/)
  assert.equal(await page.getAttribute('#rotor', 'transform'), 'rotate(241.875)')
  assert.match(await at(3.75), /0.000 from row 6 since 3 s/)
  assert.equal(await page.textContent('#status'), 'FAULT')
  assert.match(await at(5), /unknown from row 5/)
  assert.match(await at(7), /0.500 from row 1 since 6 s/)
  await at(3.25)
  if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE, fullPage: true })
  const authored = await text()
  console.log('Chromium', browser.version(), '· empty drawing → overlap → repaired motion and light')
  await control('Run', 4).selectOption('on')
  assert.match(await page.textContent('#checks'), /off · on · no rule/) // never in this recording
  await page.click('#undo')
  assert.equal(await text(), authored)
  await page.getByLabel('Run at 6', { exact: true }).selectOption('off')
  assert.match(await at(7), /0.000 from row 2 since 6 s/)
  await page.getByLabel('Run at 6', { exact: true }).selectOption('on')
  await at(3.75)
  const edited = JSON.parse(authored)
  edited[5][5] = 2
  await page.fill('#source', JSON.stringify(edited))
  assert.equal(await page.isDisabled('#add'), true)
  await page.click('#apply')
  assert.equal(await control('Seconds', 6).inputValue(), '2')
  assert.equal(await page.getAttribute('#lamp', 'opacity'), '1')
  assert.equal(await page.getAttribute('#rotor', 'transform'), 'rotate(241.875)')
  await numeric('Seconds', 1, 4)
  assert.equal(JSON.parse(await text())[5][5], 2)
  await page.click('#undo')
  await page.fill('#source', '[["*", "*", "light", "future"]]')
  await page.click('#apply')
  assert.match(await page.textContent('#error'), /unchanged/)
  await page.click('#discard')
  assert.deepEqual(JSON.parse(await text()), edited)
  const other = await open()
  await other.selectOption('#drawing', 'Belt')
  await other.fill('#source', authored)
  await other.click('#apply')
  await other.press('#time', 'End')
  assert.match(await other.textContent('#reason'), /2.1719 pitches/)
  await other.click('#undo')
  assert.equal(await other.locator('#rules tr').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Unknown case found off trace · changed recovery · edited period · reused on belt · undo')
} finally {
  await browser.close()
}
