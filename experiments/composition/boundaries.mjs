// Two edits against the unmodified Phase I checker, then a much smaller geometry comparison.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read } from '../language/read.mjs'
import { check, catalog } from '../language/check.mjs'
import { apply, keyFor, replace } from '../language/edits.mjs'
import { flatten } from '../water/curves.mjs'

const text = readFileSync(new URL('../language/water.dsj', import.meta.url), 'utf8')
const doc = check(read('dsj', text))
const { Tank, Pump, Branch } = doc.model.definitions
const vessel = keyFor(doc, 'Tank', 'vessel')
const { start, end } = doc.locate(vessel)
const extracted =
  apply(text, [replace(doc, vessel, 'Shell vessel {\n    at: [0, 0]\n  }')]) +
  '\ncomponent Shell {\n  ' +
  text.slice(start, end) +
  '\n}\n'
const swapped = apply(text, [replace(doc, keyFor(doc, 'Branch', 'pump') + '.type', 'SimplePump')])
const simple = {
  fields: { at: 'point', ...Pump.inputs, ink: 'color' },
  events: Pump.events,
  anchors: Pump.anchors,
}
function rejected(source, library, reason) {
  assert.throws(
    () => check(read('dsj', source), library),
    (e) => {
      assert.match(e.message, reason)
      console.log(e.message)
      return true
    },
  )
}
rejected(extracted, catalog, /Unresolved clip/)
rejected(swapped, { ...catalog, SimplePump: simple }, /Missing anchor pump.out/)

// Only the two consumed geometry results below. A pair is in the provider's
// frame until mapped into its parent's. Contours use the same map pointwise.
const move =
  ([x, y]) =>
  ([u, v]) => [x + u, y + v]
const station = ([x, y]) => [500 - 2 * y, 80 + x] // quarter turn after nonuniform scale
const path = Tank.objects.find((o) => o.id === 'vessel').d
// Phase I flatten accepts M,L,Q,C,Z. Expand the straight H,V segments in this one path.
const expanded = path.replace('H96', 'L96 8').replace('V123', 'L112 123').replace('H34', 'L34 158')
assert(!/[HV]/.test(expanded))
const polygon = (d) => flatten(d, 0.1)
const reference = polygon(expanded)
const inside = (points, [x, y]) => {
  let hit = false
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i]
    if (b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b)) hit = !hit
  }
  return hit
}

// A disposable supplier adds a tapered profile. The inset is the edit handle.
// No new path command, special case in the clip consumer or project code loading.
function hopper({ inset }) {
  assert(Number.isFinite(inset) && inset >= 0 && inset < 52, 'bad inset')
  return polygon(
    `M8 24 Q8 8 24 8 L96 8 Q112 8 112 24 L112 123 L${112 - inset} 158 L${8 + inset} 158 L8 123 Z`,
  )
}
const contour = (get) => ({ kind: 'closed contour', get })
const point = (xy) => ({ kind: 'point', get: () => [xy] })
const graphics = {
  Path: { contour: contour(({ d }) => polygon(d)) },
  SimplePump: { out: point(simple.anchors.out) },
  Hopper: { contour: contour(hopper) },
}
const clip = Tank.objects.find((o) => o.id === 'liquid').clip + '.contour'
const from = Branch.objects.find((o) => o.id === 'discharge').from

// A resolves a placement against one table of public members.
// B owns local drawing fields directly and adapts them to the same query
// alongside calls into reusable definitions. Neither allows private lookup.
function trial(model) {
  const edge = author('Path', 'edge', [-12, 5], { d: expanded })
  const composites = {
    Pump: { out: point(Pump.anchors.out) },
    Shell: { contour: contour(() => resolve(edge, 'edge.contour', 'closed contour')) },
    Wrong: { contour: point([0, 0]) },
    Sealed: {},
  }
  const contracts = { ...graphics, ...composites }
  function author(type, id, at, values) {
    if (model === 'A') return { id, at, target: type, args: values }
    if (Object.hasOwn(graphics, type)) return { id, at, draw: type, fields: values }
    return { id, at, use: type, args: values }
  }
  function resolve(item, ref, expected) {
    const [id, port, ...rest] = ref.split('.')
    assert(id === item.id && !rest.length, 'outside scope')
    const members =
      model === 'A' ? contracts[item.target] : item.draw ? graphics[item.draw] : composites[item.use]
    assert(members?.[port]?.kind === expected, 'missing or incompatible output ' + ref)
    return members[port].get(item.fields ?? item.args).map(move(item.at))
  }
  const world = (item) => resolve(item, clip, 'closed contour').map(station)
  const local = author('Path', 'vessel', [0, 0], { d: expanded })
  const shell = author('Shell', 'vessel', [12, -5], {})
  const external = (inset) => author('Hopper', 'vessel', [0, 0], { inset })
  for (const item of [local, shell, external(26)]) {
    assert.deepEqual(world(item), reference.map(station))
    assert.equal(inside(world(item), station([18, 150])), false) // inside the box, outside the taper
    assert.equal(inside(world(item), station([60, 150])), true)
  }
  assert.equal(inside(world(external(8)), station([18, 150])), true)
  assert.throws(() => world(external(60)), /bad inset/)
  assert.throws(() => world(author('Sealed', 'vessel', [0, 0], {})), /missing/)
  assert.throws(() => resolve(shell, 'vessel.edge.contour', 'closed contour'), /outside scope/)
  assert.throws(() => world(author('Wrong', 'vessel', [0, 0], {})), /incompatible/)

  for (const type of ['Pump', 'SimplePump']) {
    const pump = author(type, 'pump', [73, 28], {})
    const outlet = () => resolve(pump, from, 'point').map(station)[0]
    assert.deepEqual(outlet(), [380, 217])
    pump.at = [93, 28]
    assert.deepEqual(outlet(), [380, 237])
  }
  console.log(
    model,
    'matching contour vertices:',
    reference.length,
    '· taper hit changed · both outlets followed · invalid edits rejected',
  )
}
trial('A')
trial('B')
