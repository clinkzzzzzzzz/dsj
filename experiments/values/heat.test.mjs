// Fictional dryer recovery display. A supplied meter and a rough estimate happen to agree.
// All times are seconds. A clock name here certifies comparable sample instants.
import assert from 'node:assert/strict'
import test from 'node:test'

const celsius = (f) => (f - 32) / 1.8
function fixture() {
  const point = (id, value, unit, time) => ({ id, unit, value, time, quality: 'good', clock: 'site' })
  return {
    meter: point('east.power', 168, 'kW', 100),
    inlet: point('east.hot', 176, '°F', 98),
    outlet: point('east.cold', 60, '°C', 99),
    flow: point('east.mass', 2, 'kg/s', 100),
  }
}

function display(points, mode = 'estimate', now = 100, collapse = false) {
  const reads = []
  function get(key, unit) {
    const p = points[key]
    reads.push(p.id)
    if (p.unit !== unit) throw Error('description changed')
    if (p.quality !== 'good') throw Error(p.id + ' ' + p.quality)
    if (!Number.isFinite(p.value)) throw Error(p.id + ' invalid')
    if (p.clock !== 'site') throw Error('incomparable clocks')
    if (!Number.isFinite(p.time)) throw Error('unknown sample time')
    if (p.time > now) throw Error('future sample')
    if (now - p.time > 10) throw Error(p.id + ' stale')
    return p
  }
  try {
    if (mode === 'meter') return { kW: get('meter', 'kW').value, mode, reads }
    if (mode !== 'estimate') throw Error('unknown selection')
    // Model a reusable difference calculation with a public result.
    const hot = get('inlet', '°F')
    const cold = get('outlet', '°C')
    const delta = {
      kelvin: celsius(hot.value) - cold.value,
      times: collapse ? [Math.max(hot.time, cold.time)] : [hot.time, cold.time],
    }
    const mass = get('flow', 'kg/s')
    const times = [...delta.times, mass.time]
    if (Math.max(...times) - Math.min(...times) > 2) throw Error('sample skew')
    // Authored illustration coefficient in kJ/(kg K). No claim of instrument accuracy.
    const kW = 4.2 * mass.value * delta.kelvin
    if (!Number.isFinite(kW)) throw Error('calculation failed')
    return { kW, mode, reads }
  } catch (e) {
    return { issue: e.message, mode, reads }
  }
}

test('a numeric match hides a source change and a different quality contract', () => {
  const points = fixture()
  const direct = display(points, 'meter')
  const estimate = display(points)
  assert.deepEqual(direct, { kW: 168, mode: 'meter', reads: ['east.power'] })
  assert.deepEqual(estimate, { kW: 168, mode: 'estimate', reads: ['east.hot', 'east.cold', 'east.mass'] })
  points.meter.quality = 'lost'
  assert.deepEqual(display(points, 'meter'), {
    issue: 'east.power lost',
    mode: 'meter',
    reads: ['east.power'],
  })
  assert.deepEqual(display(points), estimate)
  assert.deepEqual(display(points, null), { issue: 'unknown selection', mode: null, reads: [] })
  points.flow.id = 'west.mass'
  assert.equal(display(points).kW, 168)
  assert.notDeepEqual(display(points).reads, estimate.reads)
  points.flow.value = -2
  assert.equal(display(points).kW, -168)
})

test('a derived result carrying only its newest time conceals excessive sample skew', () => {
  const points = fixture()
  points.inlet.time = 94
  assert.equal(display(points).issue, 'sample skew')
  assert.equal(display(points, 'estimate', 100, true).kW, 168)
  points.inlet.time = 98
  assert.equal(display(points, 'estimate', 108).kW, 168)
  assert.equal(display(points, 'estimate', 109).issue, 'east.hot stale')
  for (const [change, reason] of [
    [{ value: NaN }, 'east.hot invalid'],
    [{ quality: 'uncertain' }, 'east.hot uncertain'],
    [{ clock: 'other' }, 'incomparable clocks'],
    [{ time: undefined }, 'unknown sample time'],
    [{ time: 102 }, 'future sample'],
    [{ unit: '°C' }, 'description changed'],
    [{ value: Number.MAX_VALUE }, 'calculation failed'],
  ]) {
    const trial = fixture()
    Object.assign(trial.inlet, change)
    assert.equal(display(trial).issue, reason)
    assert.equal(display(trial, 'meter').kW, 168)
  }
})

test('compare the latest timestamp and an interval across all 1,331 fresh triples', () => {
  let within = 0,
    falsePasses = 0
  const points = fixture()
  for (let a = 90; a <= 100; a++) {
    for (let b = 90; b <= 100; b++) {
      for (let c = 90; c <= 100; c++) {
        points.inlet.time = a
        points.outlet.time = b
        points.flow.time = c
        const expected = Math.abs(a - b) <= 2 && Math.abs(a - c) <= 2 && Math.abs(b - c) <= 2
        const interval = display(points)
        const latest = display(points, 'estimate', 100, true)
        assert.equal(interval.kW === 168, expected)
        if (expected) {
          within++
          assert.equal(latest.kW, 168)
        } else if (latest.kW === 168) falsePasses++
      }
    }
  }
  assert.deepEqual({ within, falsePasses }, { within: 179, falsePasses: 360 })
})

test('compare in declared precision before formatting a temperature', () => {
  // Synthetic exact decimal inputs. For threshold d tenths °C the boundary is 3200 + 18d hundredths °F.
  let missed = 0,
    premature = 0,
    wrongScaled = 0
  for (let d = -200; d <= 1200; d++) {
    for (const step of [-1, 0, 1]) {
      const hundredths = 3200 + 18 * d + step
      const converted = celsius(hundredths / 100)
      const expected = step >= 0
      if (step === 0 && converted < d / 10) missed++
      if (step === -1 && Number(converted.toFixed(1)) >= d / 10) premature++
      const scaled = 5 * (hundredths - 3200) >= d * 90
      if (scaled !== expected) wrongScaled++
    }
  }
  assert.deepEqual({ missed, premature, wrongScaled }, { missed: 366, premature: 1401, wrongScaled: 0 })
  assert(celsius(50.54) < 10.3)
})
