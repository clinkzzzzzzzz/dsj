import assert from 'node:assert/strict'
import test from 'node:test'
import { channel, period, readings } from '../water/trace.mjs'

test('skip paints or skip changes in the water shaft trace', () => {
  // Exact tenths of a displayed degree. Each held rpm adds one tenth per second.
  assert.equal(period, 12)
  let wrong = 0, wrongEnd = 0, missedLoss = 0
  for (let mask = 0; mask < 2 ** (period - 1); mask++) {
    let previousPaint = 0, everyChange = 0, onPaint = 0
    let diverged = false, sawLoss = false
    for (let t = 1; t <= period; t++) {
      const prior = readings.shaftA[t - 1]
      if (prior !== null) everyChange += prior
      if (t < period && !(mask & (1 << (t - 1)))) continue
      const lastSeen = readings.shaftA[previousPaint]
      if (lastSeen !== null) onPaint += (t - previousPaint) * lastSeen
      const expected = channel('shaftA', t)
      assert.equal(everyChange, expected.integral)
      if (expected.quality === 'lost') sawLoss = true
      if (onPaint !== expected.integral) diverged = true
      previousPaint = t
    }
    if (diverged) wrong++
    if (everyChange !== onPaint) wrongEnd++
    if (!sawLoss) missedLoss++
    assert.equal(everyChange, 2970)
  }
  assert.deepEqual({ wrong, wrongEnd, missedLoss }, { wrong: 2044, wrongEnd: 2036, missedLoss: 1024 })
})

test('a new report can restore a rate without restoring the missing travel', () => {
  // Invented contract. Comparable sample seconds, increasing source sequence,
  // a two-second lease and no retroactive repair of the live illustration.
  let latest, now = 0, travel = 0
  function at(t, report) {
    assert.ok(t >= now)
    if (latest?.quality === 'good') {
      const until = Math.min(t, latest.sample + 2)
      travel += Math.max(0, until - now) * latest.rate
    }
    now = t
    if (report && (!latest || report.seq > latest.seq)) latest = report
    const status = !latest ? 'waiting' : t >= latest.sample + 2 ? 'expired' : latest.quality
    return [travel, status, latest?.seq]
  }
  const report = (seq, sample, quality = 'good') => ({ seq, sample, quality, rate: 3 })
  assert.deepEqual(at(0), [0, 'waiting', undefined])
  assert.deepEqual(at(0, report(1, 0)), [0, 'good', 1])
  assert.deepEqual(at(2), [6, 'expired', 1])
  assert.deepEqual(at(4, report(3, 4)), [6, 'good', 3])
  assert.deepEqual(at(5, report(2, 1)), [9, 'good', 3])
  assert.deepEqual(at(5, report(4, 5, 'uncertain')), [9, 'uncertain', 4])
  assert.deepEqual(at(6, report(5, 6)), [9, 'good', 5])
  assert.deepEqual(at(7), [12, 'good', 5])
})

test('interrupt an opening panel and compare three meanings of reverse', () => {
  // Units of reveal. At 400 ms a 0 → 100, one-second linear reveal is closing again.
  const ramp = (start, elapsed, duration) => start * Math.max(0, 1 - elapsed / duration)
  const at = (t) => [ramp(100, t - 400, 1000), ramp(40, t - 400, 1000), ramp(40, t - 400, 400)]
  assert.deepEqual(at(400), [100, 40, 40])
  assert.deepEqual(at(600), [80, 32, 20])
  assert.deepEqual(at(1000), [40, 16, 0])
})
