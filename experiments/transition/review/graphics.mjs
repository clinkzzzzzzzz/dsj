// A few interior probes on a single flat example, not a backend benchmark.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(new URL('../../water/package.json', import.meta.url))('playwright')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const page = await browser.newPage({ viewport: { width: 500, height: 200 }, deviceScaleFactor: 1 })
  await page.setContent('<style>body { margin:0; display:flex } svg { display:block }</style><body></body>')
  const result = await page.evaluate(() => {
    // Parent motion is a translation. A child rotates and scales the panel.
    // Local (x,y) maps to (90 + shift - y, 10 + 2x). Probes sample x = 5, 20, 35.
    function svg(width, id) {
      return `<svg width="120" height="120">
        <defs><clipPath id="${id}"><rect width="${width}" height="40"/></clipPath></defs>
        <g transform="translate(90 10)"><g transform="rotate(90) scale(2 1)">
          <rect class="slot" width="40" height="40" clip-path="url(#${id})"/>
        </g></g></svg>`
    }
    const points = [[75, 20], [75, 50], [75, 80], [45, 20]]
    function hits(node, shift = 0) {
      const { left, top } = node.getBoundingClientRect()
      return points.map(([x, y]) => document.elementFromPoint(left + x + shift, top + y).matches('.slot'))
    }
    function pair(shared) {
      document.body.innerHTML = svg(10, 'cut') + svg(30, shared ? 'cut' : 'other')
      const [left, right] = document.querySelectorAll('svg')
      const alongside = [hits(left), hits(right)]
      left.remove()
      const alone = hits(right)
      right.querySelector('g').setAttribute('transform', 'translate(103 10)')
      const moved = hits(right, 13)
      right.querySelector('.slot').setAttribute('opacity', 0)
      return { alongside, alone, moved, transparent: hits(right, 13) }
    }
    function canvas(width, shift) {
      const node = document.createElement('canvas')
      node.width = node.height = 120
      const ctx = node.getContext('2d')
      const body = new Path2D(), cut = new Path2D()
      body.rect(0, 0, 40, 40)
      cut.rect(0, 0, width, 40)
      ctx.translate(90 + shift, 10)
      ctx.rotate(Math.PI / 2)
      ctx.scale(2, 1)
      ctx.clip(cut)
      ctx.fill(body)
      const probe = fn => points.map(([x, y]) => fn(x + shift, y))
      return {
        pixel: probe((x, y) => ctx.getImageData(x, y, 1, 1).data[3] > 0),
        path: probe((x, y) => ctx.isPointInPath(body, x, y)),
        both: probe((x, y) => ctx.isPointInPath(body, x, y) && ctx.isPointInPath(cut, x, y)),
      }
    }
    return { collision: pair(true), distinct: pair(false), small: canvas(10, 0), large: canvas(30, 13) }
  })
  const narrow = [true, false, false, false], wide = [true, true, false, false]
  assert.deepEqual(result.collision.alongside, [narrow, narrow])
  assert.deepEqual(result.collision.alone, wide)
  assert.deepEqual(result.distinct.alongside, [narrow, wide])
  for (const state of ['alone', 'moved', 'transparent']) assert.deepEqual(result.distinct[state], wide)
  for (const [trial, expected] of [[result.small, narrow], [result.large, wide]]) {
    assert.deepEqual(trial.path, [true, true, true, false])
    assert.deepEqual(trial.both, expected)
    assert.deepEqual(trial.pixel, expected)
  }
  console.log('Chromium', browser.version(), '· SVG second clip when sharing an id, then alone:',
    result.collision.alongside[1], result.collision.alone)
  console.log('Distinct ids and explicit Canvas clip hits agree at 8 probes · transparent SVG still takes hits')
} finally {
  await browser.close()
}
