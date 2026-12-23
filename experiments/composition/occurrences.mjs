// Hold the Phase I language fixed and vary only ownership, source order and bindings.
import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'
import { readFileSync } from 'node:fs'
import { read } from '../language/read.mjs'
import { check } from '../language/check.mjs'
import { apply, extract, keyFor, rebind, replace } from '../language/edits.mjs'
import { replay, sample } from '../language/replay.mjs'

const source = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')
const open = (text) => check(read('dsj', text))
const base = open(source('../language/water.dsj') + '\n' + source('twins.dsj'))
const plant = 'TreatmentPlant'
const east = plant + '/east/right/pump',
  west = plant + '/west/right/pump'
const entry = (plan) => {
  const player = replay(plan, plant)
  return Array.from({ length: 48 }, (_, i) => player.step(i / 4, sample(Math.floor(i / 4))))
}
const before = entry(base)
const pumps = Object.keys(before[0].routes).map((path) => path.slice(0, -'/housing'.length))
assert.deepEqual(pumps, [plant + '/east/left/pump', east, plant + '/west/left/pump', west])
assert.deepEqual(Object.values(before[0].routes), Array(4).fill('inspect'))

// The Phase I extraction adds a definition boundary. All visible mark data
// and inspection routes should be preserved under an explicit path mapping.
const nested = open(extract(base))
const after = entry(nested)
for (const [i, { marks, routes }] of after.entries()) {
  const mapped = Object.entries(marks).map(([path, m]) => [path.replace('/blade/rotor', '/rotor'), m])
  assert.deepEqual(Object.fromEntries(mapped), before[i].marks)
  assert.deepEqual(routes, before[i].routes)
}

// Probe only the four radius-4 hubs drawn last inside Wheel in the Phase I preview.
function pickHub(frame, x, y) {
  const hits = Object.entries(frame.marks).filter(
    ([, m]) =>
      m.type === 'Wheel' && Math.hypot(x - m.offset[0] - m.pivot[0], y - m.offset[1] - m.pivot[1]) <= 4,
  )
  assert.equal(hits.length, 1)
  return hits[0][0]
}
function select(plan, hit, scope) {
  assert(hit.startsWith(scope + '/'), 'outside editing scope')
  const [root, ...ids] = scope.split('/')
  const defs = plan.model.definitions
  const owner = ids.reduce((name, id) => defs[name].objects.find((o) => o.id === id).type, root)
  const id = hit.slice(scope.length + 1).split('/')[0]
  const loc = plan.locations.get(keyFor(plan, owner, id) + '.id')
  assert.equal(plan.text.slice(loc.start, loc.end), id)
  return owner + '.' + id
}
const hit = pickHub(after[16], 125, 190)
assert.equal(hit, east + '/blade/rotor')
const selected = [plant, plant + '/east', plant + '/east/right', east, east + '/blade'].map((scope) =>
  select(nested, hit, scope),
)
assert.deepEqual(selected, [
  'TreatmentPlant.east',
  'PumpStation.right',
  'Branch.pump',
  'Pump.blade',
  'Rotor.rotor',
])
assert.throws(() => select(nested, hit, plant + '/west'), /outside editing scope/)
assert.equal(select(nested, pickHub(after[16], 565, 190), west), 'Pump.blade')
assert.throws(() => select(nested, pickHub(before[16], 125, 190), east), /No Pump.rotor/)
console.log('48 frames remapped · selection:', selected.join(' → '))

// Swap equal-length declarations to put identical text at the old offsets.
const path = (id) => keyFor(base, plant, id)
const block = (id) => {
  const { start, end } = base.locate(path(id))
  return base.text.slice(start, end)
}
assert.equal(block('east').length, block('west').length)
const reordered = open(
  apply(base.text, [replace(base, path('east'), block('west')), replace(base, path('west'), block('east'))]),
)
const local = (plan) => rebind(plan, plant, 'east', 'rightSpeed', 'north.rpm')
const edit = (plan, patch) => open(apply(plan.text, [patch]))
const wrong = edit(reordered, local(base))
const right = edit(reordered, local(reordered))
const shared = edit(base, rebind(base, 'PumpStation', 'right', 'drive', 'a.rpm'))
const undo = rebind(right, plant, 'east', 'rightSpeed', 'middle.rpm')
assert.equal(edit(right, undo).text, reordered.text)
function changed(label, plan, targets) {
  const changed = new Set()
  for (const [i, { marks, routes }] of entry(plan).entries()) {
    assert.deepEqual(routes, before[i].routes)
    assert.deepEqual(new Set(Object.keys(marks)), new Set(Object.keys(before[i].marks)))
    for (const [path, mark] of Object.entries(marks)) {
      if (!isDeepStrictEqual(mark, before[i].marks[path])) changed.add(path)
    }
  }
  const expected = targets.flatMap((p) => [p + '/rotor', p + '/speedReadout'])
  assert.deepEqual(changed, new Set(expected))
  console.log(label, '· changed marks:', [...changed].join(', ') || 'none')
}
changed('reorder', reordered, [])
changed('shared', shared, [east, west])
changed('stale offset', wrong, [west])
changed('relocated', right, [east])

// Give only east/right a different rotor ink. Compare two edits that are
// initially equivalent, then change the nested default and the shared layout.
const station = 'PumpStation'
const { start, end } = base.locate('definitions.' + station)
const body = base.text.slice(start, end)
const forward = open(
  apply(base.text, [
    replace(
      base,
      'definitions.' + station,
      body
        .replace('  event inspect', '  option rightInk: color = "#137856"\n  event inspect')
        .replace('  Branch right {', '  Branch right {\n    ink <- rightInk'),
    ),
    replace(base, path('east'), block('east').replace('east {', 'east {\n    rightInk: "#16658a"')),
  ]),
)
const copy = body
  .replace(station, 'EastStation')
  .replace('  Branch right {', '  Branch right {\n    ink: "#16658a"')
const fork = open(apply(base.text, [replace(base, path('east') + '.type', 'EastStation')]) + '\n' + copy)
function upgrade(plan) {
  return open(
    apply(plan.text, [
      replace(plan, 'definitions.Branch.options.ink', '"#934721"'),
      replace(plan, keyFor(plan, station, 'right') + '.at', '[73, 148]'),
    ]),
  )
}
const forwarded = entry(forward)
const forked = entry(fork)
for (const [i, frame] of forwarded.entries()) {
  const marks = structuredClone(before[i].marks)
  marks[east + '/rotor'].fill = '#16658a'
  for (const result of [frame, forked[i]]) {
    assert.deepEqual(result.marks, marks)
    assert.deepEqual(result.routes, before[i].routes)
  }
}
function rightPumps(plan) {
  const { marks } = entry(upgrade(plan))[0]
  return [east, west].map((path) => {
    const rotor = marks[path + '/rotor']
    return [rotor.fill, rotor.offset[1]]
  })
}
assert.deepEqual(rightPumps(base), [
  ['#934721', 168],
  ['#934721', 168],
])
assert.deepEqual(rightPumps(forward), [
  ['#16658a', 168],
  ['#137856', 168],
])
assert.deepEqual(rightPumps(fork), [
  ['#16658a', 158],
  ['#934721', 168],
])
console.log('after upgrade · copied default pins west ink · fork misses east layout change')

// A tiny simulated operation ledger, independent of the Phase I inspection events.
// Same meter, two local drafts. Request numbers restart on a new binding.
const slots = new Map(pumps.map((path) => [path, { generation: 1, next: 0, route: path, draft: null }]))
const slot = (path) => slots.get(path)
function send(path) {
  const s = slot(path)
  s.pending = { path, generation: s.generation, request: ++s.next, route: s.route, hz: s.draft }
  return { ...s.pending }
}
function reply(token, result) {
  const s = slot(token.path)
  if (!s?.pending || s.generation !== token.generation || s.pending.request !== token.request) return false
  s.feedback = result
  delete s.pending
  return true
}
slot(west).draft = 24
slot(east).draft = 32.5
const first = send(east)
assert.equal(first.hz, 32.5)
assert(reply(first, 'rejected'))
assert.equal(slot(east).feedback, 'rejected')
assert.equal(slot(west).draft, 24)
for (const pump of pumps.filter((p) => p !== east)) assert.equal(slot(pump).feedback, undefined)
function bind(route) {
  const generation = slot(east).generation + 1
  slots.set(east, { generation, next: 0, route, draft: 32.5 })
}
bind('alternate')
const old = send(east)
bind(east)
bind('alternate')
const fresh = send(east)
assert.deepEqual({ ...old, generation: fresh.generation }, fresh)
assert(!reply(old, 'late'))
assert(!reply({ ...fresh, request: 0 }, 'other'))
assert(reply(fresh, 'accepted'))
const inFlight = send(east)
slots.clear()
assert(!reply(inFlight, 'late'))
console.log('independent drafts · stale response after route reuse and close ignored')
