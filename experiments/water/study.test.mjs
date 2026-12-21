import test from 'node:test'
import assert from 'node:assert/strict'
import { channel, work, visual, readings, period } from './trace.mjs'
import { flatten, dashes } from './curves.mjs'
import { returnPath } from './plant.mjs'

test('measured zero, lost, recovered zero and reversal keep independent motion', () => {
  const w = work()
  for (const row of Object.values(readings)) assert.equal(row.length, period)
  const [zero, lost, again, back] = [4, 5, 6, 7.5].map((t) => visual(w, t))
  assert.deepEqual(
    [zero, lost, again, back].map((v) => v.pumps[0].flow.value),
    [0, null, 0, -46],
  )
  assert.equal(lost.total, null)
  assert.equal(again.total, 135)
  for (const field of ['travel', 'angle']) {
    assert.equal(zero.pumps[0][field], lost.pumps[0][field])
    assert.equal(again.pumps[0][field], lost.pumps[0][field])
    assert.ok(back.pumps[0][field] < again.pumps[0][field])
    assert.ok(again.pumps[1][field] > lost.pumps[1][field])
  }
  assert.equal(visual(w, 8.9).storage.fill, null)
  assert.equal(visual(w, 9).storage.fill, visual(w, 7).storage.fill)
  assert.equal(visual(w, 1.25).intake.fill, 72.5)
  assert.equal(channel('A', period + 0.5).integral, channel('A', period).integral + 38)
})
test('edits keep source, shaft and adjacent binding independent', () => {
  const w = work(),
    a = visual(w, 5)
  w.pumps[0].x += 30
  w.tangent[1] -= 112
  w.pumps[0].bind = 'B'
  const b = visual(JSON.parse(JSON.stringify(w)), 5)
  assert.equal(b.pumps[0].flow.value, 48)
  assert.equal(b.pumps[0].shaft.value, null)
  assert.equal(b.pumps[0].open, null)
  assert.deepEqual(a.pumps[1], b.pumps[1])
  assert.equal(b.total, null)
  assert.deepEqual(w.annotation, work().annotation)
})
test('finite-chord subdivision refines at zoom, preserves endpoint edits, round-trip dash phase', () => {
  const w = work()
  w.end = [1381, 575]
  const d = returnPath(w)
  assert.deepEqual(flatten(d, 0.2)[0], w.end)
  assert.ok(flatten(d, 0.02).length > flatten(d, 0.2).length)
  assert.ok(flatten('M0 0C150 0 -75 0 50 0', 0.1).length > 2)
  const points = [
    [0, 0],
    [4, 0],
    [4, 8],
  ]
  assert.deepEqual(dashes(points, [6, 4, 0]), [
    [
      [0, 0],
      [4, 0],
      [4, 2],
    ],
    [
      [4, 6],
      [4, 8],
    ],
  ])
  assert.deepEqual(dashes(points, [6, 4, -2]), dashes(points, [6, 4, 8]))
})

// Lower eight fixed, trusted visual recipes into JS functions once. Independent
// phase accumulators check step-by-step updates against random-access replay.
// No project parser, runtime code generation, script execution or customer code.
test('small property recipes match replay across a wrap and two recoveries', () => {
  const plan = [
    ['travel', 'integrate', 'flow', 1.2],
    ['angle', 'integrate', 'shaft', Math.PI / 1800],
    ['state', 'sign', 'flow', ['流量中断', '反向', '零流量', '正向']],
    ['missing', 'missing', 'flow'],
    ['rotor', 'sign', 'shaft', ['#ae7421', '#2474aa', '#83948f', '#13845f']],
    ['power', 'scale', 'pressure', [0.16, 1.6]],
    ['alarm', 'read', 'alarm'],
    ['open', 'read', 'open'],
  ]
  const prepare = ([out, kind, key, param]) => {
    let position = 0
    return (sample, dt) => {
      const v = sample[key]
      switch (kind) {
        case 'integrate': {
          const before = position
          if (v !== null) position += dt * v * param
          return [out, before]
        }
        case 'missing':
          return [out, v === null]
        case 'sign':
          return [out, param[v === null ? 0 : 2 + Math.sign(v)]]
        case 'scale':
          return [out, v === null ? null : param[0] + v * param[1]]
        case 'read':
          return [out, v]
        default:
          throw Error('Unknown relationship')
      }
    }
  }
  const w = work()
  for (const [i, { bind, tag }] of w.pumps.entries()) {
    const operations = plan.map(prepare)
    for (let j = 0; j < period * 8; j++) {
      const t = j / 4,
        k = Math.floor(t) % period,
        p = visual(w, t).pumps[i]
      const sample = {
        flow: readings[bind][k],
        shaft: readings['shaft' + tag][k],
        alarm: tag === 'B' && readings.alarmB[k],
        pressure: readings['pressure' + tag][k],
        open: readings['open' + tag][k],
      }
      const values = Object.fromEntries(operations.map((op) => op(sample, 0.25)))
      for (const key of ['state', 'missing', 'rotor', 'alarm', 'open']) assert.equal(values[key], p[key])
      assert.ok(Math.abs(values.angle - p.angle) < 1e-9 && Math.abs(values.travel - p.travel) < 1e-9)
      assert.equal(values.power, 0.16 + 1.6 * p.pressure)
    }
  }
})
