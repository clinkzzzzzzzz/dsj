// A schematic rewind stand, not a simulation. Lengths are in drawing units.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { read } from '../language/read.mjs'
import { check, catalog } from '../language/check.mjs'
import { replay, sample } from '../language/replay.mjs'
import { flatten } from '../water/curves.mjs'

// How much state did the earlier experiment actually share?
const water = readFileSync(new URL('../language/water.dsj', import.meta.url), 'utf8')
const twice = water.replace(
  /  Pipe discharge \{[^}]+\}/,
  (pipe) => pipe + '\n' + pipe.replace('discharge', 'second').replace('H317', 'H350'),
)
const player = replay(check(read('dsj', twice)))
player.step(0, sample(0))
const { marks } = player.step(1, sample(1))
const branch = 'Transfer/transfer/p1/'
const pipes = Object.keys(marks).filter((k) => k.startsWith(branch) && marks[k].type === 'Pipe')
assert.equal(pipes.length, 2)
const trails = pipes.map((k) => marks[branch + marks[k].paint + '/trail'])
assert.equal(trails[0].phase, 76 * 1.2)
assert.equal(trails[0], trails[1])
console.log('Phase I · two strokes reference one trail at', trails[0].phase)

// A new vocabulary entry can pass structural checks without supplying the math.
const head = (body) =>
  read(
    'dsj',
    `component Head {
  input diameter: number
  ${body}
}`,
  )
const literal = 'Path strip {\n    d: "M0 0 L192 39.19"\n    fill: "#007a77"\n  }'
check(head(literal))
assert.throws(
  () => check(head(literal.replace('d: "M0 0 L192 39.19"', 'd <- tangent(diameter)'))),
  /Unknown helper tangent/,
)
const custom = head('TangentStrip strip {\n    diameter <- diameter\n  }')
assert.throws(() => check(custom), /Unknown capability TangentStrip/)
check(custom, { ...catalog, TangentStrip: { fields: { diameter: 'number' } } })
console.log('Phase I · literal accepted · tangent helper absent · descriptor passes field check only')

// Compare two applications in each of two stands. All controls reset only
// after settling the preceding interval. Missing speed holds motion.
const east = [1.5, 1.5, null, -0.5, 0]
const west = [1, 1, 1, 1, 1]
const style = Object.freeze({ pitch: 28, scale: 8 })
function run(speed, resetAt) {
  let shared = 0,
    travel = 0
  const local = [0, 0],
    origin = [0, 0]
  return speed.map((v, t) => {
    const step = (speed[t - 1] ?? 0) * style.scale
    travel += step
    shared += step
    for (const i of [0, 1]) {
      local[i] += step
      if (t === resetAt && i === 1) {
        shared = local[i] = 0
        origin[i] = travel
      }
    }
    const phase = (x) => ((x % style.pitch) + style.pitch) % style.pitch
    const own = local.map(phase)
    const factored = origin.map((zero) => phase(travel - zero))
    assert.deepEqual(own, factored)
    return { own, coupled: [phase(shared), phase(shared)], visible: v !== null }
  })
}
const a = run(east, 1),
  b = run(west)
assert.deepEqual(
  a.map((f) => f.own),
  [
    [0, 0],
    [12, 0],
    [24, 12],
    [24, 12],
    [20, 8],
  ],
)
assert.deepEqual(
  a.map((f) => f.visible),
  [true, true, false, true, true],
)
assert.deepEqual(a.at(-1).coupled, [8, 8])
assert.deepEqual(b.at(-1).own, [4, 4])
assert.deepEqual(run(east).at(-1).own, [20, 20]) // fresh preview without reset
console.log('t=4 · shared reset', a[4].coupled, '· local or factored', a[4].own, '· west', b[4].own)

// Guide at the origin, roll centered at (span,0). Positive y points down.
// In the sketch r = measured diameter in mm / 10.
function contact(span, r, side) {
  if (!(r > 0 && span > r)) return null
  return [span - (r * r) / span, side * r * Math.sqrt(1 - (r / span) ** 2)]
}
const near = (a, b) => assert(Math.abs(a - b) < 1e-8)
const world = ([x, y]) => [500 - 2 * y, 80 + x]
function drag([, v], r, writer, currentRadius) {
  assert.equal(writer, 'literal', 'bound span')
  assert.equal(r, currentRadius, 'stale diameter')
  const x = v - 80 // inverse map, project pointer onto local x
  assert(x > 0, 'no tangent')
  return (x + Math.sqrt(x * x + 4 * r * r)) / 2
}
for (const r of [40, 60])
  for (const side of [-1, 1]) {
    for (const span of [200, 220]) {
      const [x, y] = contact(span, r, side)
      near(Math.hypot(x - span, y), r)
      near(x * (x - span) + y * y, 0)
      near(drag(world([x, y]), r, 'literal', r), span)
    }
  }
assert.equal(contact(200, null, 1), null)
assert.equal(contact(60, 60, 1), null)
const handle = world(contact(220, 60, -1))
assert.throws(() => drag(handle, 60, 'reading', 60), /bound span/)
assert.throws(() => drag(handle, 60, 'literal', 40), /stale diameter/)
console.log('tangency and inverse handle · 8 cases · missing, degenerate, bound and stale guarded')

// Native mathematical circle versus a common approximate four-cubic path.
// Look halfway between the ideal and approximate radii at one known parameter.
const r = 60,
  k = (4 * (Math.sqrt(2) - 1)) / 3,
  h = r * k
const d = `M${r} 0 C${r} ${h} ${h} ${r} 0 ${r} C${-h} ${r} ${-r} ${h} ${-r} 0 C${-r} ${-h} ${-h} ${-r} 0 ${-r} C${h} ${-r} ${r} ${-h} ${r} 0 Z`
const t = 0.2,
  s = 1 - t
const x = r * s ** 3 + 3 * r * s * s * t + 3 * h * s * t * t
const y = r * t ** 3 + 3 * r * s * t * t + 3 * h * s * s * t
const error = Math.hypot(x, y) - r
const zoom = 64
const ratio = (r + error / 2) / (r + error)
const probe = [x * ratio, y * ratio]
assert(Math.hypot(...probe) > r)
const points = flatten(d, 0.1 / zoom)
// Positive x intersection of the polygon at the probe's y in the first quadrant.
const i = points.findIndex((p) => p[1] >= probe[1])
const [x0, y0] = points[i - 1],
  [x1, y1] = points[i]
const edge = x0 + ((x1 - x0) * (probe[1] - y0)) / (y1 - y0)
assert(edge > probe[0])
console.log(
  'cubic at t=0.2 · radial error',
  error.toFixed(6),
  'units ·',
  (zoom * error).toFixed(3),
  'px at 64× · hit differs with',
  points.length - 1,
  'segments',
)

// A single deterministic drawing, including the trace that supplies the dash offsets.
function plate() {
  const navy = '#183848',
    teal = '#007a77',
    orange = '#bf4c22',
    grey = '#54707c'
  const label = (x, y, text, color = navy, size = 16, weight = 500, anchor = 'start') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}">${text}</text>`
  const stand = [60, 40]
    .map((r, i) => {
      const [x, y] = contact(200, r, i ? 1 : -1)
      const Y = 144 + i * 152,
        phase = a[4].own[i]
      const web = `M0 0 L${x.toFixed(3)} ${y.toFixed(3)}`
      return `<g transform="translate(78 ${Y}) scale(1.32)">
  <g transform="translate(200 0)" stroke="${grey}" fill="#e6eff0">
    <circle r="${r}" stroke-width="1.6"/>
    <circle r="${r - 5}" fill="none"/><circle r="${r - 10}" fill="none"/>
    <circle r="18" fill="white"/><circle r="11" fill="${navy}"/>
    <path d="M-5 0H5 M0 -5V5" stroke="white"/>
  </g>
  <path d="${web}" stroke="${teal}" stroke-width="10"/>
  <path d="${web}" stroke="white" stroke-width="6" stroke-dasharray="3 ${style.pitch - 3}" stroke-dashoffset="${-phase}"/>
  <circle r="10" fill="white" stroke="${navy}" stroke-width="3"/><circle r="4" fill="${grey}"/>
  <circle cx="${x.toFixed(3)}" cy="${y.toFixed(3)}" r="5" fill="${i ? teal : orange}" stroke="white" stroke-width="2"/>
</g>
${label(42, Y + (i ? 54 : -57), i ? 'LOWER' : 'UPPER', teal, 14, 700)}
${label(42, Y + (i ? 77 : -34), 'Ø ' + r * 10 + ' mm')}`
    })
    .join('\n')
  const table = east
    .map((speed, t) => {
      const X = 664 + 65 * t
      const cell = (y, v, c = navy) => label(X, y, v, c, 17, 600, 'middle')
      return [
        cell(107, t, grey),
        cell(148, speed ?? '—', speed === null ? orange : navy),
        ...a[t].own.map((v, i) => cell(200 + i * 42, v, i && t === 1 ? orange : a[t].visible ? teal : grey)),
      ].join('\n')
    })
    .join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 398" font-family="DejaVu Sans, sans-serif">
<title>East rewind stand at four seconds. Both strips stopped, upper phase 20 and lower phase 8.</title>
<rect width="980" height="398" fill="#f6f9fa"/>
<path d="M473 24V374 M501 166H954 M501 261H954" stroke="#bdced4"/>
${label(35, 39, 'East   /   Twin rewinder', navy, 22, 700)}
${label(431, 38, '4 s', grey, 18, 600, 'end')}
<path d="M78 144V296" stroke="#c2d2d7" stroke-width="6"/>
${stand}
<path d="M221 70H297L312 68" stroke="${orange}" fill="none"/>
${label(146, 65, 'Contact', orange, 15, 600)}
<path d="M78 228V242M78 235H342M342 228V242" fill="none" stroke="${grey}" stroke-dasharray="4 3"/>
${label(120, 226, 'Span 200', grey)}
${label(502, 39, 'One speed, two phases', navy, 22, 700)}
${label(502, 67, 'Offsets in drawing units, repeating every 28', grey, 15)}
<rect x="705" y="217" width="48" height="35" rx="5" fill="#fbe6da"/>
${['Time (s)', 'Speed (m/s)', 'Upper', 'Lower'].map((text, i) => label(502, [107, 148, 200, 242][i], text, grey, 16, 600)).join('\n')}
${table}
${label(502, 297, '1 s', orange, 16, 700)}${label(550, 297, 'Reset the lower strip only.')}
${label(502, 331, '2 s', orange, 16, 700)}${label(550, 331, 'Speed lost. Hold offsets and hide marks.')}
${label(502, 365, '4 s', teal, 16, 700)}${label(550, 365, 'Stopped after reversal. Both offsets persist.')}
</svg>\n`
}
const file = new URL('rewinder.svg', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, plate())
else assert.equal(readFileSync(file, 'utf8'), plate())
