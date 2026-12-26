import assert from 'node:assert/strict'
import test from 'node:test'

// One point on a rotor, in drawing units. The parent has translation only.
// Exact quarter-turns keep the comparison independent of rounding.
const tip = [8, 0]
const plus = ([x, y], [dx, dy]) => [x + dx, y + dy]
const stages = {
  rotor: ([x, y], turns) => [[x, y], [-y, x], [-x, -y], [y, -x]][turns % 4],
  zoom: ([x, y], scale) => [x * scale, y * scale],
  offset: plus,
  placement: plus,
}

const drive = { id: 'drive', stage: 'rotor', value: 1 }
const hover = { id: 'hover', stage: 'zoom', value: 1.5 }
const fault = { id: 'fault', stage: 'offset', value: [4, 0] }
const vendor = { id: 'vendor', stage: 'offset', value: [0, -2] }
const scene = { id: 'scene', stage: 'placement', value: [100, 40] }
const terms = [drive, hover, fault, vendor, scene]

function apply(entries) {
  const point = entries.reduce((p, { stage, value }) => stages[stage](p, value), tip)
  return point.map((n) => n === 0 ? 0 : n) // ±0 occupy the same position.
}

// In this proposed public rule any number of offsets can contribute in parent
// axes. Only the owner may replace the underlying placement or drive.
function compose(entries) {
  const ids = new Set(), exclusive = new Map(), offsets = []
  for (const term of entries) {
    const { id, stage } = term
    if (ids.has(id)) throw Error('duplicate contribution')
    ids.add(id)
    if (stage === 'offset') offsets.push(term)
    else {
      if (exclusive.has(stage)) throw Error('competing ' + stage)
      if ({ rotor: 'drive', placement: 'scene', zoom: 'hover' }[stage] !== id)
        throw Error('undeclared authority')
      exclusive.set(stage, term)
    }
  }
  const chain = [exclusive.get('rotor'), exclusive.get('zoom'), ...offsets, exclusive.get('placement')]
  return apply(chain.filter(Boolean))
}

function* orders(items) {
  if (!items.length) yield []
  for (const item of items)
    for (const rest of orders(items.filter((x) => x !== item))) yield [item, ...rest]
}

test('add and remove independent effects in every subset and registration order', () => {
  const tips = new Set()
  let matches = 0, trials = 0
  for (let mask = 0; mask < 32; mask++) {
    const active = terms.filter((_, i) => (1 << i) & mask)
    // Separate calculation in final coordinates for any subset of the five terms.
    const radius = active.includes(hover) ? 12 : 8
    const x = (active.includes(drive) ? 0 : radius) + (active.includes(fault) ? 4 : 0)
    const y = (active.includes(drive) ? radius : 0) - (active.includes(vendor) ? 2 : 0)
    const expected = active.includes(scene) ? [100 + x, 40 + y] : [x, y]
    for (const order of orders(active)) {
      trials++
      assert.deepEqual(compose(order), expected)
      if (order.length === 5) {
        const point = apply(order)
        tips.add(point.join(','))
        if (point[0] === 104 && point[1] === 50) matches++
      }
    }
  }
  assert.deepEqual([trials, tips.size, matches], [326, 46, 12])
})

test('preview masks changing motion, replacing an offset leaves the other participants running', () => {
  function sample(t, preview, external) {
    const base = { ...scene, value: [100 + 10 * (t - 1), 40] }
    const rotation = { ...drive, value: t }
    const live = [base, rotation, hover, fault]
    if (external) live.push(external)
    const underlying = compose(live)
    return { underlying, visible: preview ?? underlying }
  }
  const pin = [200, 80]
  assert.deepEqual(sample(1, pin, vendor), { underlying: [104, 50], visible: pin })
  const replacement = { ...vendor, value: [0, 3] }
  assert.deepEqual(sample(2, pin, replacement), { underlying: [102, 43], visible: pin })
  assert.deepEqual(sample(2, null, replacement).visible, [102, 43])
  assert.deepEqual(sample(2, null, null).visible, [102, 40])
  assert.throws(() => compose([scene, vendor, replacement]), /duplicate/)
  assert.throws(() => compose([drive, { ...vendor, stage: 'rotor' }]), /competing/)
  assert.throws(() => compose([{ ...vendor, stage: 'rotor' }]), /authority/)
})

test('a rule preserving peak intensity can hide the requested trough on the same property', () => {
  // The client asks for both a minimum glow of 0.8 when selected and an
  // alternating 0.2/1 glow during a trip. The trough is incompatible.
  function indication(selected, trip, pulse) {
    const selection = selected ? 0.8 : 0
    const alarm = trip ? (pulse ?? 1) : 0
    return {
      combined: Math.max(selection, alarm),
      separate: [selection, alarm],
      cause: !trip ? 'inactive' : pulse === null ? 'failed' : 'active',
    }
  }
  assert.deepEqual([0.2, 1].map((v) => indication(true, true, v).combined), [0.8, 1])
  assert.deepEqual(indication(true, true, 0.2).separate, [0.8, 0.2])
  assert.deepEqual(indication(true, true, null), { combined: 1, separate: [0.8, 1], cause: 'failed' })
  assert.equal(indication(true, false, null).cause, 'inactive')
  assert.equal(indication(false, true, 0.2).combined, 0.2)
})

test('transformed hit feedback can oscillate or remember a prior hover without an authored latch', () => {
  // At rest a marker covers [0,10]. On hover it moves right by 4.
  function next(pointer, hovered) {
    const origin = hovered ? 4 : 0
    return pointer >= origin && pointer <= origin + 10
  }
  function steps(pointer, hovered, stableRegion) {
    return Array.from({ length: 4 }, () => {
      hovered = next(pointer, stableRegion ? false : hovered)
      return hovered
    })
  }
  assert.deepEqual(steps(1, false, false), [true, false, true, false])
  assert.deepEqual(steps(12, false, false), [false, false, false, false])
  assert.deepEqual(steps(12, true, false), [true, true, true, true])
  assert.deepEqual(steps(1, false, true), [true, true, true, true])
  assert.deepEqual(steps(12, true, true), [false, false, false, false])
})
