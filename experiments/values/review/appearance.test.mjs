import assert from 'node:assert/strict'
import test from 'node:test'
import { readings } from '../../water/trace.mjs'

// A service pump. Signals are semantic cues on a drawing. Nothing here tests pixel visibility.
// Two ways to offer the same inputs to an inspector and to a composition rule.
function properties(row) {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      {
        value,
        owner: owners[key],
        editableHere: key === 'custom',
      },
    ]),
  )
}

const owners = {
  theme: 'library',
  custom: 'caller',
  run: 'host',
  alarm: 'host',
  pulse: 'animation',
  focus: 'interaction',
  service: 'extension',
}

function roles(row) {
  const options = { theme: row.theme, custom: row.custom }
  const inputs = { run: row.run, alarm: row.alarm }
  const outputs = { pulse: row.pulse, focus: row.focus, service: row.service }
  return {
    ...Object.fromEntries(
      Object.entries(options).map(([key, value]) => [
        key,
        {
          value,
          owner: key === 'custom' ? 'caller' : 'library',
          editableHere: key === 'custom',
        },
      ]),
    ),
    ...Object.fromEntries(
      Object.entries(inputs).map(([key, value]) => [
        key,
        {
          value,
          owner: 'host',
          editableHere: false,
        },
      ]),
    ),
    ...Object.fromEntries(
      Object.entries(outputs).map(([key, value]) => [
        key,
        {
          value,
          owner: owners[key],
          editableHere: false,
        },
      ]),
    ),
  }
}

const read = (fields) => Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]))

// Independently registered candidates. null means deliberately inactive. Each tie needs a policy.
function candidates(r) {
  return [
    ['fill', 0, 'factory'],
    ['fill', 1, r.theme],
    ['fill', 2, r.custom],
    ['fill', 3, r.run === 'on' ? null : r.run],
    ['outline', 6, r.alarm === 'clear' ? null : r.alarm === '?' ? 'alarm?' : 'trip-' + (r.pulse ?? 'steady')],
    ['ring', 5, r.focus ? 'focus' : null],
    ['badge', 4, r.service ? 'service' : null],
  ]
}

function rank(entries) {
  const result = {}
  const seen = new Set()
  for (const [target, priority, value] of entries.toSorted((a, b) => a[1] - b[1])) {
    if (value === null) continue
    const key = target + '/' + priority
    if (seen.has(key)) throw Error('ambiguous ' + key)
    seen.add(key)
    result[target] = value
  }
  return result
}

// Separate, manually written alternative with one expression per result.
function explicit(r) {
  const fill = r.run !== 'on' ? r.run : (r.custom ?? r.theme ?? 'factory')
  const result = { fill }
  if (r.alarm === '?') result.outline = 'alarm?'
  if (r.alarm === 'trip') result.outline = 'trip-' + (r.pulse ?? 'steady')
  if (r.focus) result.ring = 'focus'
  if (r.service) result.badge = 'service'
  return result
}

test('vary input organization, composition policy and drawing capacity independently', () => {
  let rows = 0,
    suppressed = 0
  for (const theme of [null, 'blue'])
    for (const custom of [null, 'green'])
      for (const run of ['on', 'off', 'run?'])
        for (const alarm of ['clear', 'trip', '?'])
          for (const pulse of ['dim', 'bright', null])
            for (const focus of [false, true])
              for (const service of [false, true]) {
                const row = { theme, custom, run, alarm, pulse, focus, service }
                const uniform = properties(row),
                  distinct = roles(row)
                assert.deepEqual(uniform, distinct)
                const expected = explicit(row)
                // The single-fill experiment offers only mutually exclusive tokens.
                const single = expected.outline ?? expected.ring ?? expected.badge ?? expected.fill
                const requested = [alarm !== 'clear', focus, service].filter(Boolean).length
                const signals = [expected.outline, expected.ring, expected.badge].filter(Boolean)
                assert.equal(signals.length, requested)
                const dropped = signals.some((signal) => signal !== single)
                assert.equal(dropped, requested > 1)
                if (dropped) suppressed++
                for (const fields of [uniform, distinct]) {
                  const values = read(fields)
                  const layers = candidates(values)
                  assert.deepEqual(explicit(values), expected)
                  assert.deepEqual(rank(layers), expected)
                  assert.deepEqual(rank(layers.toReversed()), expected)
                  assert.equal(rank(layers.map(([, p, v]) => ['fill', p, v])).fill, single)
                }
                rows++
              }
  assert.deepEqual({ rows, suppressed }, { rows: 432, suppressed: 252 })
})

test('a published contribution can be replaced without reauthoring the pump', () => {
  const pump = candidates({ theme: 'blue', custom: null, run: 'on', alarm: 'trip', pulse: null })
  const first = ['badge', 4, 'service']
  const next = ['badge', 4, 'calibration']
  const base = rank(pump)
  assert.deepEqual(base, { fill: 'blue', outline: 'trip-steady' })
  assert.deepEqual(rank([...pump, first]), { ...base, badge: 'service' })
  assert.deepEqual(rank([...pump, next]), { ...base, badge: 'calibration' })
  assert.throws(() => rank([...pump, first, next]), /ambiguous badge/)
  assert.deepEqual(rank(pump), base)
  // A distinct rank resolves deterministically but could silence the trip cue.
  assert.equal(rank([...pump, ['outline', 7, 'calibration']]).outline, 'calibration')
})

test('a temporarily hidden rotor needs a history policy independent of fill selection', () => {
  const speeds = readings.shaftA.slice(0, 3)
  assert.deepEqual(speeds, [1230, 1380, 1530])
  // Hide for [1,3). Each sample holds for a second. Use the existing visual scale.
  const angle = (rates) => rates.reduce((a, rpm) => a + rpm * 0.1, 0) % 360
  assert.equal(angle(speeds), 54)
  assert.equal(angle(speeds.slice(0, 1)), 123)
  assert.equal(angle([]), 0)
})

test('eight independent indications can share one declared combination rule', () => {
  // A library offers a details marker and a separate incomplete-data cue.
  // Each provider supplies a visible indication, no indication or a failed result.
  const names = ['service', 'drive', 'vibration', 'oil', 'seal', 'efficiency', 'meter', 'limit']
  function combine(contributions) {
    const active = new Set(),
      unknown = new Set()
    for (const [name, result] of contributions) {
      if (result === 1) active.add(name)
      if (result === 2) unknown.add(name)
    }
    return { active, unknown }
  }
  let mixed = 0
  for (let state = 0; state < 3 ** names.length; state++) {
    const entries = names.map((name, i) => [name, Math.floor(state / 3 ** i) % 3])
    const all = combine(entries)
    assert.deepEqual(combine(entries.toReversed()), all)
    const flags = entries.map(([, flag]) => flag)
    assert.equal(all.active.size > 0, flags.includes(1))
    assert.equal(all.unknown.size > 0, flags.includes(2))
    if (all.active.size && all.unknown.size) mixed++
    // Remove one contributor without rewriting the aggregator. Unrelated causes must survive.
    for (const ids of Object.values(all)) ids.delete('oil')
    assert.deepEqual(combine(entries.filter(([owner]) => owner !== 'oil')), all)
  }
  assert.equal(mixed, 6050)
})
