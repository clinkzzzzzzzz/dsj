import assert from 'node:assert/strict'
import test from 'node:test'
import Find from './find.js'

test('extract, round-trip without the pump, and adopt a change only on the valve', () => {
  const local = Find.local()
  const text = JSON.stringify(Find.release(local))
  assert.doesNotMatch(text, /P-101|list.find|halo/)
  const pump = Find.adopt(local, JSON.parse(text))
  const valve = Find.adopt(Find.valve, JSON.parse(text))
  const next = JSON.parse(text)
  next.revision++
  next.fade.repeat = 'ignore while active'
  const upgraded = Find.adopt(valve, next)
  let changedRuns = 0, changedSamples = 0
  for (let mask = 0; mask < 16; mask++) {
    const events = [0, 1, 2, 3].filter((at) => mask & (1 << at))
    let changed = false
    for (let t = 0; t <= 5; t += 0.5) {
      // Separate oracle for a two-second fade that always restarts.
      const last = events.findLast((at) => at <= t)
      const expected = last === undefined ? 0 : Math.max(0, 1 - (t - last) / 2)
      for (const use of [local, pump, valve]) assert.equal(Find.sample(use, events, t), expected)
      if (expected !== Find.sample(upgraded, events, t)) {
        changed = true
        changedSamples++
      }
    }
    if (changed) changedRuns++
    assert.equal(Find.sample(upgraded, events, 5), 0)
  }
  assert.deepEqual([changedRuns, changedSamples], [8, 30])
  assert.deepEqual([pump.edition.revision, upgraded.edition.revision], [1, 2])
})

test('same release, different event routes, explicit override versus inherited default', () => {
  const first = Find.release(Find.local())
  const pump = Find.adopt(Find.pump, first)
  const valve = Find.adopt(Find.valve, first)
  assert.equal(Find.sample(pump, [0, 1], 1.5), 0.75)
  assert.equal(Find.sample(valve, [0], 1.5), 0.25)
  const pinned = Find.duration(valve, 2)
  const next = structuredClone(first)
  next.revision = 2
  next.fade.seconds = 3
  assert.equal(Find.sample(Find.adopt(valve, next), [0], 1.5), 0.5)
  assert.equal(Find.sample(Find.adopt(pinned, next), [0], 1.5), 0.25)
  assert.equal(Find.sample(Find.adopt(Find.duration(pinned, undefined), next), [0], 1.5), 0.5)
})

test('block extraction with an unaccounted dependency and reject incompatible replacements', () => {
  const edition = Find.release(Find.local())
  const captured = Find.local()
  captured.fade.until = 'pump.panelClosed'
  assert.throws(() => Find.release(captured), /dependency/)
  assert.throws(() => Find.adopt(Find.valve, { ...edition, trigger: 'selection' }), /event input/)
  assert.throws(() => Find.adopt(Find.valve, { ...edition, requires: 'new clock' }), /unavailable/)
  assert.throws(() => Find.duration(Find.local(), 0), /positive/)
})

// A station author chains two responses. Which change starts the fade?
// Assume adjacent known Boolean samples. The first sample establishes a baseline.
function starts(rows, gateFirst) {
  const events = []
  for (let t = 1; t < rows.length; t++) {
    const wasHigh = gateFirst ? rows[t - 1].trip && rows[t - 1].selected : rows[t - 1].trip
    if (rows[t].selected && rows[t].trip && !wasHigh) events.push(t)
  }
  return events
}

test('moving selection across edge detection changes a composed response', () => {
  const fade = Find.adopt(Find.valve, Find.release(Find.local()))
  let different = 0
  for (let mask = 0; mask < 256; mask++) {
    const rows = [0, 1, 2, 3].map((t) => ({
      trip: Boolean(mask & (1 << (2 * t))),
      selected: Boolean(mask & (2 << (2 * t))),
    }))
    const before = starts(rows, false)
    const after = starts(rows, true)
    if (rows.some((_, t) => Find.sample(fade, before, t) !== Find.sample(fade, after, t))) different++
  }
  assert.equal(different, 47)
  const witness = [{ selected: false, trip: true }, { selected: true, trip: true }]
  assert.deepEqual(starts(witness, false), [])
  assert.deepEqual(starts(witness, true), [1])
})
