import test from 'node:test'
import assert from 'node:assert/strict'
import { channel, work, visual, readings, period } from './trace.mjs'
import { flatten, dashes } from './curves.mjs'
import { pen } from './drawing.mjs'
import { instruments } from './instruments.mjs'
import { currentField } from './flow.mjs'
import { plant, returnPath } from './plant.mjs'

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
      assert.equal(values.power, p.pressure === null ? null : 0.16 + 1.6 * p.pressure)
    }
  }
})

function record(draw) {
  const labels = [],
    paths = []
  draw(
    pen({
      path: (t, d) => paths.push([t, d]),
      text: (_, x, y, text) => {
        labels.push(text)
        return text.length * 10
      },
      clip: (_, d, body) => body(),
    }),
  )
  return { labels, paths }
}

test('XV-04 follows feedback through zero, reversal and independent outages', () => {
  const w = work()
  for (const [time, flow, state] of [
    [3, '+10', '开'],
    [4, '0', '开'],
    [5, '0', '关'],
    [7, '-10', '开'],
    [8, '-16', '开'],
    [9, '-10', '未知'],
  ]) {
    const v = visual(w, time)
    const { labels, paths } = record((d) => plant(d, w, v))
    assert.ok(labels.includes('XV-04  ' + state))
    assert.ok(labels.includes(flow + ' m³/h'))
    const arrow = paths.find(([t]) => t.x === 555 && t.y === 780)
    assert.equal(arrow?.[0].a, flow === '0' ? undefined : Number(flow) > 0 ? Math.PI : 0)
  }
  const v = visual(w, 3)
  v.bypass.value = null
  const { labels } = record((d) => plant(d, w, v))
  assert.ok(labels.includes('XV-04  开') && labels.includes('— m³/h'))
})

test('pressure loss withdraws only pressure cues, then valid zero and modulation recover', () => {
  const w = work(),
    field = currentField()
  for (const t of [8, 9, 10, 11]) {
    const v = visual(w, t),
      p = v.pumps[0]
    const { labels, paths } = record((d) => plant(d, w, v))
    const panel = record((d) => instruments(d, v)).labels
    const value = ['0.42', null, '0.00', '0.42'][t - 8]
    assert.ok(labels.includes((value ?? '—') + ' MPa'))
    assert.ok(panel.includes(value ?? '中断'))
    assert.equal(
      paths.some(([pos, d]) => pos.x === 908 && pos.y === 282 && d.startsWith('M0 -46L')),
      value !== null,
    )
    const u = field.drive(p, w)
    assert.equal(u.power.value, value === null ? 1 : 0.16 + 1.6 * Number(value))
    assert.equal(u.beacon, value === null ? 0 : 5 * Number(value))
    if (t === 9) {
      assert.ok(panel.includes('-52') && panel.includes('-890'))
      assert.equal(u.live.value, 1)
      assert.ok(visual(w, t + 0.5).pumps[0].travel < p.travel)
    }
  }
  const alarm = visual(w, 1)
  alarm.pumps[1].pressure = null
  const { labels } = record((d) => plant(d, w, alarm))
  assert.ok(labels.includes('高压') && labels.includes('— MPa') && labels.includes('0.44 MPa'))
})
