// A real button, an in-memory destination and three counters. No operation is sent.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(new URL('../water/package.json', import.meta.url))('playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 200 } })
  await page.setContent('<button style="width:160px;height:70px">Apply to A</button>')
  await page.evaluate(() => {
    const button = document.querySelector('button')
    let press, target = 'A', generation = 1
    window.counts = { releaseAndClick: [], click: [], guarded: [] }
    window.rebind = (id) => {
      target = id
      generation++
      button.textContent = 'Apply to ' + id
    }
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId)
      press = { generation, pointer: e.pointerId }
    }
    button.onpointerup = (e) => {
      counts.releaseAndClick.push(target)
      if (press?.pointer === e.pointerId) {
        press.inside = document.elementFromPoint(e.clientX, e.clientY) === button
      }
    }
    button.onpointercancel = () => { press = undefined }
    button.onkeydown = (e) => {
      if (e.code === 'Space' && !e.repeat) press = { generation, inside: true }
    }
    button.onclick = () => {
      counts.releaseAndClick.push(target)
      counts.click.push(target)
      if (press?.generation === generation && press.inside) counts.guarded.push(target)
      press = undefined
    }
  })
  const { mouse, keyboard } = page
  async function exercise(kind, changes = [], outside = false) {
    await page.evaluate(() => {
      rebind('A')
      for (const counter of Object.values(counts)) counter.length = 0
    })
    if (kind === 'mouse') {
      await mouse.move(60, 32)
      await mouse.down()
      if (outside) await mouse.move(340, 100)
    } else {
      await page.focus('button')
      await keyboard.down('Space')
    }
    for (const id of changes) await page.evaluate((id) => rebind(id), id)
    if (kind === 'mouse') await mouse.up()
    else await keyboard.up('Space')
    const result = await page.evaluate(() => counts)
    console.log(kind, changes, { outside }, result)
    return Object.values(result)
  }
  console.log('Chromium', browser.version())
  assert.deepEqual(await exercise('mouse'), [['A', 'A'], ['A'], ['A']])
  assert.deepEqual(await exercise('mouse', ['B']), [['B', 'B'], ['B'], []])
  assert.deepEqual(await exercise('mouse', ['B', 'A']), [['A', 'A'], ['A'], []])
  assert.deepEqual(await exercise('mouse', [], true), [['A', 'A'], ['A'], []])
  assert.deepEqual(await exercise('space'), [['A'], ['A'], ['A']])
  assert.deepEqual(await exercise('space', ['B']), [['B'], ['B'], []])
} finally {
  await browser.close()
}
