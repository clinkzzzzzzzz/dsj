// Compare two source-selection policies over the same water station and synthetic edits.
import assert from 'node:assert/strict'
import test from 'node:test'
import { channel, readings, period } from '../water/trace.mjs'
import { sample } from '../language/replay.mjs'

const value = (n) => ({ value: n })
const issue = (reason) => ({ reason })
const read = (n) => (n === null ? issue('lost') : value(n))
const absent = Symbol('no contribution')

// U. Ordered candidates. Only an explicitly absent candidate yields to the next one.
function property(...layers) {
  for (const candidate of layers) {
    const result = candidate()
    if (result !== absent) return result
  }
  throw Error('unsupplied')
}
// R. Resolve the supplied argument before reading its result. Forward presence through three calls.
function argument(caller, defaultValue) {
  const forward = (args) => (Object.hasOwn(args, 'limit') ? { limit: args.limit } : {})
  const tank = forward(forward(forward(caller)))
  const selected = Object.hasOwn(tank, 'limit') ? tank.limit : () => value(defaultValue)
  return selected()
}

test('changing a default affects omission alone, even with three forwards', () => {
  for (const limit of [absent, value(68), value(0), issue('lost'), issue('invalid'), issue('stale')]) {
    const caller = limit === absent ? {} : { limit: () => limit }
    for (const revision of [68, 75]) {
      const u = property(
        () => limit,
        () => value(revision),
      )
      const r = argument(caller, revision)
      assert.deepEqual(u, r)
      assert.deepEqual(r, limit === absent ? value(revision) : limit)
    }
  }
})

test('the effective fill agrees under priority and explicit composition, including failed animation', () => {
  const tints = [value('green'), value('blue'), issue('lost')]
  const alarms = [value(true), value(false), issue('lost')]
  const pulses = [value('bright red'), value('dark red'), issue('lost')]
  let differences = 0
  for (const tint of tints)
    for (const alarm of alarms)
      for (const pulse of pulses) {
        const layeredReads = [],
          composedReads = []
        function overlay() {
          layeredReads.push('alarm')
          if (alarm.reason) return alarm
          if (!alarm.value) return absent
          layeredReads.push('pulse')
          return pulse
        }
        const contribution = overlay()
        const layered = property(
          () => contribution,
          () => {
            layeredReads.push('tint')
            return tint
          },
        )
        // One conditional with two lazy arms. Read only the selected input.
        const get = (name) => {
          composedReads.push(name)
          return { alarm, pulse, tint }[name]
        }
        const condition = get('alarm')
        const composed = condition.reason ? condition : get(condition.value ? 'pulse' : 'tint')
        assert.deepEqual(layered, composed)
        assert.deepEqual(layeredReads, composedReads)
        // Negative control. Removing a failed contribution also uncovers an unrelated base.
        const fallThrough = property(
          () => (contribution.reason ? absent : contribution),
          () => tint,
        )
        if (layered.reason && !fallThrough.reason) differences++
      }
  assert.equal(differences, 8)
})

test('a lost comparison is not normal, and a zero denominator is a different failure', () => {
  // Unlike the Phase I Tank, this variant permits a parent-supplied limit or a local 68 m³ default.
  function display(level, high, capacity) {
    const extent = level.reason
      ? level
      : capacity === 0
        ? issue('division by zero')
        : value(Math.min(1, Math.max(0, level.value / capacity)))
    const comparison = level.reason ? level : high.reason ? high : value(level.value >= high.value)
    return { extent, comparison }
  }
  const { volume, limit } = sample(9)
  const level = read(volume)
  const linked = argument({ limit: () => read(limit) }, 68)
  const current = display(level, linked, 120)
  assert(Math.abs(current.extent.value - 0.54) < 1e-12)
  assert.deepEqual(current.comparison, issue('lost'))
  const omitted = display(level, argument({}, 68), 120)
  assert.deepEqual(omitted.comparison, value(false))
  assert.deepEqual(display(level, read(0), 0), {
    extent: issue('division by zero'),
    comparison: value(true),
  })
  // A permissive numeric fallback would display a definite NORMAL at 9 s.
  assert.deepEqual(display(level, value(limit ?? 68), 120), omitted)
})

test('all three meters contribute, even though the historical loss was only on A', () => {
  // The earlier fixture precomputes delivery with a null check on A alone.
  function total(meters) {
    const missing = Object.keys(meters).filter((k) => meters[k] === null)
    return missing.length ? issue(missing) : value(meters.A + meters.B + meters.C)
  }
  const at = (t) => Object.fromEntries(['A', 'B', 'C'].map((k) => [k, channel(k, t).value]))
  for (let t = 0; t < period; t++) assert.equal(total(at(t)).value ?? null, readings.delivery[t])
  const t4 = at(4)
  assert.deepEqual(total(t4), value(87))
  for (const key of ['A', 'B', 'C']) {
    const meters = { ...t4, [key]: null }
    assert.deepEqual(total(meters), issue([key]))
  }
  assert.deepEqual(total({ ...t4, B: null, C: null }), issue(['B', 'C']))
  // Reapply just the old fixture's arithmetic to a new outage. JS adds null as zero.
  const { A, B, C } = { ...t4, B: null }
  assert.equal(A === null ? null : A + B + C, 32)
})

test('the last numeric payload can remain zero through loss and recovery', () => {
  const history = [4, 5, 6].map((t) => channel('shaftA', t))
  assert.deepEqual(
    history.map((s) => s.value),
    [0, null, 0],
  )
  // A second, simulated provider keeps a payload while reporting loss.
  const samples = history.map((s) => ({ ...s, value: s.value ?? 0 }))
  const changed = (key) => samples.slice(1).filter((s, i) => key(s) !== key(samples[i])).length
  assert.equal(
    changed((s) => s.value),
    0,
  )
  assert.equal(
    changed((s) => s.quality),
    2,
  )
  assert.deepEqual(
    samples.map((s) => (s.quality === 'good' ? value(s.value) : issue(s.quality))),
    [value(0), issue('lost'), value(0)],
  )
})
