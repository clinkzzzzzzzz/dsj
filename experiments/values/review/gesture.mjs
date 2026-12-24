// Optional, real pointer input on a rectangle standing in for Station.p2.
// The browser receives only fixture numbers and styles, never work-supplied script.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { read } from '../../language/read.mjs'
import { check } from '../../language/check.mjs'
import { apply, keyFor, replace } from '../../language/edits.mjs'

const { chromium } = createRequire(new URL('../../water/package.json', import.meta.url))('playwright')
const source = readFileSync(new URL('../../language/water.dsj', import.meta.url), 'utf8')
const open = (text) => check(read('dsj', text))
const base = open(source)
const field = keyFor(base, 'Station', 'p2') + '.at'
const position = (plan) => plan.model.definitions.Station.objects.find((o) => o.id === 'p2').at
assert.deepEqual(position(base), [73, 138])

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } })
  await page.setContent(
    '<style>body{margin:0}main{transform-origin:0 0;transform:scale(2)}div{width:32px;height:32px;background:teal}</style><main><div></div></main>',
  )
  await page.evaluate(([x, y]) => {
    const mark = document.querySelector('div')
    const frame = mark.parentElement
    mark.style.transform = 'translate(' + x + 'px,' + y + 'px)'
    const motion = mark.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(12px)' }], {
      duration: 1000,
      composite: 'add',
    })
    motion.pause()
    motion.currentTime = 500
    const scale = () => new DOMMatrix(getComputedStyle(frame).transform).a
    let drag
    mark.onpointerdown = (e) => {
      mark.setPointerCapture(e.pointerId)
      drag = { start: e.clientX, scale: scale() }
    }
    mark.onpointerup = (e) => {
      if (scale() !== drag.scale) {
        window.result = 'frame changed'
        return
      }
      // This handle has a declared placement target. Movement is a delta in its parent.
      const next = x + (e.clientX - drag.start) / drag.scale
      mark.style.transform = 'translate(' + next + 'px,' + y + 'px)'
      window.result = [next, y]
    }
  }, position(base))
  const mark = page.locator('div')
  const left = async () => (await mark.boundingBox()).x
  assert.equal(await left(), 158) // (73 + 6) * 2
  async function drag(changeFrame) {
    await page.mouse.move(170, 290)
    await page.mouse.down()
    await page.mouse.move(186, 290, { steps: 4 })
    if (changeFrame) await page.locator('main').evaluate((el) => (el.style.transform = 'scale(3)'))
    await page.mouse.up()
    return page.evaluate(() => window.result)
  }
  assert.equal(await drag(true), 'frame changed')
  await page.locator('main').evaluate((el) => (el.style.transform = 'scale(2)'))
  const next = await drag(false)
  assert.deepEqual(next, [81, 138])
  assert.equal(await left(), 174)
  const flattened = (await left()) / 2
  await mark.evaluate((el, x) => (el.style.transform = 'translateX(' + x + 'px)'), flattened)
  assert.equal(await left(), 186) // Saving the displayed coordinate counts the animation twice.
  const patch = replace(base, field, JSON.stringify(next))
  const changed = open(apply(source, [patch]))
  assert.deepEqual(position(changed), next)
  await mark.evaluate(
    (el, [x, y]) => (el.style.transform = 'translate(' + x + 'px,' + y + 'px)'),
    position(changed),
  )
  assert.equal(await left(), 174)
  assert.equal(apply(changed.text, [replace(changed, field, patch.old)]), source)

  const sampled = await mark.evaluate((el) => {
    const sample = () => new DOMMatrix(getComputedStyle(el).transform).e
    function hold(transform, composite) {
      const effect = el.animate([{ transform }, { transform }], { duration: 1000, composite })
      effect.pause()
      effect.currentTime = 500
      return effect
    }
    const mask = hold('translateX(200px)', 'replace')
    const before = sample()
    el.style.transform = 'translateX(90px)'
    const hidden = sample()
    mask.cancel()
    const revealed = sample()
    for (const effect of el.getAnimations()) effect.cancel()
    const base = sample()
    el.style.transform = 'translateX(10px)'
    const first = hold('scale(2)', 'add')
    const translateFirst = sample()
    first.cancel()
    el.style.transform = 'scale(2)'
    hold('translateX(10px)', 'add')
    return [before, hidden, revealed, base, translateFirst, sample()]
  })
  assert.deepEqual(sampled, [200, 200, 96, 90, 10, 20])
  console.log(
    'Chromium',
    browser.version(),
    '· stale frame canceled · base 73 → 81 · screen 158 → 174 · exact undo',
  )
  console.log('Masked, edited, unmasked, base, two additive orders:', sampled)
} finally {
  await browser.close()
}
