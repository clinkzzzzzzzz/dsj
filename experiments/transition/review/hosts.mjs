// Run only with browser.mjs --review. Use its two served shells unchanged.
// These assertions characterize failures. Reversing a failure should fail the study.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sample } from '../../language/replay.mjs'
import { east, west, original, revised, prepare } from '../handoff.mjs'

const old = prepare(original), current = prepare(revised)
const unsupported = { ...current, requires: ['depth'] }
const refusal = 'Previous panel retained · Unsupported panel requirements'
const filename = name => name + '.json'
const input = { ...sample(4), useBackup: true }

export async function review(browser, name, url) {
  const page = await browser.newPage()
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(url)
  await page.waitForFunction(() => window.trial)
  await page.context().setOffline(true)
  // Only pause resolution of the real A file's read. No sleep or simulated install.
  await page.evaluate(() => {
    const read = File.prototype.text
    File.prototype.text = async function () {
      const result = await read.call(this)
      if (this.name === 'A.json') await new Promise(resolve => { window.releaseA = resolve })
      return result
    }
  })
  const send = (key, work) => page.locator('input').setInputFiles({
    name: filename(key), mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(work)),
  })
  const label = text => page.waitForFunction(s => document.querySelector('small').textContent === s, text)
  async function load(key, work, expected = filename(key)) {
    await send(key, work)
    await label(expected)
  }
  async function hold(work) {
    await send('A', work)
    await page.waitForFunction(() => Boolean(window.releaseA))
  }
  async function finish(expected) {
    await page.evaluate(() => { window.releaseA(); delete window.releaseA })
    await label(expected)
  }
  const step = (signals = input) => page.evaluate(s => window.trial.sample(0, s), signals)
  const state = () => page.evaluate(() => window.trial.status())
  const pump = id => page.locator('button[data-pump="' + id + '"]')
  async function check(rpm) {
    await step()
    assert.equal(await page.locator('button').count(), 4)
    assert.ok((await pump(east).innerText()).includes(rpm + ' rpm'))
  }
  for (const bad of [false, true]) for (let i = 0; i < 5; i++) {
    await load('Start', current)
    await check(600)
    const before = (await state()).generation
    await hold(old)
    await load('B', bad ? unsupported : current, bad ? refusal : 'B.json')
    await check(600)
    assert.equal((await state()).generation, before + (bad ? 0 : 1))
    await finish('A.json')
    await check(1010)
    assert.equal((await state()).generation, before + (bad ? 1 : 2))
  }
  console.log(name, '· A overrides B 5/5, overrides retained view 5/5 · 600 → 1010')

  // An obsolete failure can also take the status line away from a successful load.
  await hold(unsupported)
  await load('B', current)
  const installed = await state()
  await finish(refusal)
  assert.deepEqual(await state(), installed)
  await check(600)
  console.log(name, '· late refusal replaces B label while B stays live')

  async function answer(index, message) {
    await page.evaluate(([i, text]) => window.trial.answer(i, text), [index, message])
    assert.equal(await page.locator('output').textContent(), message)
  }
  await pump(east).click()
  await pump(west).click()
  await answer(1, 'West')
  await answer(0, 'East')
  // Reusing a target name is not a fresh interaction identity.
  for (const id of [east, west, east]) await pump(id).click()
  await answer(4, 'East new')
  await answer(2, 'East old')
  assert.equal((await state()).generation, installed.generation)
  console.log(name, '· West → East · East new → East old in one session')

  const broken = { ...current, programs: current.programs.filter(p => p.label !== 'TreatmentPlant.east.rightSpeed') }
  assert.equal(broken.programs.length, current.programs.length - 1)
  await load('Incomplete', broken)
  assert.equal((await state()).generation, installed.generation + 1)
  const fault = await page.evaluate(s => {
    try { window.trial.sample(0, s) } catch (error) { return String(error) }
  }, input)
  assert.match(fault, /TypeError: .*undefined .*'get'/)
  assert.equal(await page.locator('button').count(), 0)
  assert.equal((await state()).observers, 1)
  console.log(name, '·', fault, '· 0 controls, 1 observer')

  await load('Restored', current)
  await check(600)
  // Add a third use with new logic, without adding any host inputs or handlers.
  const third = `  PumpStation spare {
    at: [900, 20]
    a <- north
    b <- south
    rightSpeed <- choose(south.run, choose(useBackup, south.rpm, north.rpm), middle.rpm)
    on inspect -> inspect
  }
}`
  await load('Six', prepare(revised.slice(0, revised.lastIndexOf('}')) + third))
  const spare = pump('TreatmentPlant/spare/right/pump')
  for (const [run, backup, speed] of [
    [true, true, '600 rpm'], [true, false, '0 rpm'], [false, false, '1010 rpm'], [null, true, 'NO SHAFT DATA'],
  ]) {
    await step({ ...input, useBackup: backup, south: { ...input.south, run } })
    assert.equal(await page.locator('button').count(), 6)
    assert.ok((await spare.locator('span').innerText()).startsWith(speed + ' ·'))
  }
  await spare.click()
  assert.deepEqual((await state()).messages.at(-1), { target: 'TreatmentPlant/spare/right/pump/housing', intent: 'inspect' })
  console.log(name, '· six pumps · conditional 600, 0, 1010, missing · new route')
  const bins = prepare(readFileSync(new URL('bins.dsj', import.meta.url), 'utf8'))
  await load('Bins', bins)
  const result = await step({ beltStopped: false, upperFull: true, lowerFull: false })
  assert.deepEqual(result.rows, [])
  assert.equal(await page.locator('main').innerText(), '')
  assert.equal((await state()).observers, 1)
  console.log(name, '· Bins accepted · empty surface without an exception')
  await page.evaluate(() => window.trial.unmount())
  assert.equal((await state()).observers, 0)
  assert.deepEqual(errors, [])
  await page.close()
}
