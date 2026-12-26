import assert from 'node:assert/strict'
import test from 'node:test'
import { replay, sample } from '../../language/replay.mjs'
import { prepare, revised, east, west, entry, open } from '../handoff.mjs'
import { project } from '../projection.mjs'

// Only the selector varies. The two tachometers here are complete constant samples.
const work = prepare(revised)
function observe(step, seconds, selector) {
  const { marks } = step(seconds, { ...sample(4), ...selector })
  assert.equal(marks[west + '/speedReadout'].text, '1010 rpm')
  return [marks[east + '/speedReadout'].text, marks[east + '/rotor'].phase]
}

test('three histories, same last reading · 120, 60 or 161 degrees', () => {
  for (const second of [{ useBackup: true }, { useBackup: null }, {}]) {
    const kept = second.useBackup === true, missing = second.useBackup === null
    for (const start of [() => replay(open(revised), entry).step, () => project(work)]) {
      const step = start()
      assert.deepEqual(observe(step, 0, { useBackup: true }), ['600 rpm', 0])
      assert.deepEqual(observe(step, 1, second), [kept ? '600 rpm' : missing ? null : '1010 rpm', 60])
      assert.deepEqual(observe(step, 2, { useBackup: true }), ['600 rpm', kept ? 120 : missing ? 60 : 161])
    }
  }
})

// A possible adapter for one ordered Boolean stream. The host contract gives
// each connection increasing consecutive positions and authoritative snapshots.
// Loss is explicit. Bad quality clears the value. Good quality cannot recreate it.
function adapter() {
  let active, value, reason
  function clear(why) { value = null; reason = why }
  function bind() {
    const binding = active = {}
    let last = -1, ready = false
    clear('waiting')
    return (seq, kind, fields) => {
      if (active !== binding) return 'retired'
      if (seq <= last) return 'late'
      const adjacent = seq === last + 1
      last = seq
      if (kind === 'delta' && (!ready || !adjacent)) {
        ready = false
        return clear('no baseline')
      }
      if (kind === 'full') {
        ready = Object.hasOwn(fields, 'bit')
        if (!ready) return clear('incomplete')
      }
      if (fields.bad) return clear('bad quality')
      if (!Object.hasOwn(fields, 'bit')) return
      if (fields.bit === null) return clear('lost')
      if (typeof fields.bit !== 'boolean') {
        ready = false
        return clear('invalid')
      }
      value = fields.bit
      reason = 'known'
    }
  }
  return { bind, read: () => ({ useBackup: value }), reason: () => reason }
}

test('full snapshots and actual unmerged deltas give the same display under the declared contract', () => {
  const feed = adapter(), send = feed.bind()
  const delta = project(work), full = project(work)
  const rows = [
    ['full', { bit: true }, true, 0],
    ['delta', {}, true, 60],
    ['delta', { bad: true }, null, 120],
    ['delta', { bad: false }, null, 120],
    ['delta', { bit: false }, false, 120],
    ['delta', { bit: null }, null, 221],
    ['delta', {}, null, 221],
    ['delta', { bit: true }, true, 221],
  ]
  rows.forEach(([kind, fields, expected, angle], t) => {
    send(100 + t, kind, fields)
    const row = observe(delta, t, feed.read())
    assert.deepEqual(row, observe(full, t, { useBackup: expected }))
    assert.equal(row[1], angle)
    if (t === 2) assert.equal(feed.reason(), 'bad quality')
    if (t === 5) assert.equal(feed.reason(), 'lost')
  })
})

test('a gap, invalid full observation or old binding cannot donate a baseline', () => {
  const feed = adapter(), a = feed.bind()
  const read = (expected, reason) => {
    assert.deepEqual(feed.read(), { useBackup: expected })
    assert.equal(feed.reason(), reason)
  }
  a(5, 'delta', { bit: true })
  read(null, 'no baseline')
  a(6, 'full', { bit: false })
  read(false, 'known')
  assert.equal(a(6, 'delta', { bit: true }), 'late')
  read(false, 'known')
  a(8, 'delta', {})
  read(null, 'no baseline')
  assert.equal(a(7, 'delta', { bit: true }), 'late')
  a(9, 'delta', { bit: true })
  read(null, 'no baseline')
  a(12, 'full', { bit: true })
  read(true, 'known')
  a(13, 'full', {})
  read(null, 'incomplete')
  a(14, 'full', { bit: 'false' })
  read(null, 'invalid')
  const b = feed.bind()
  b(0, 'full', { bit: false })
  const aAgain = feed.bind()
  assert.equal(a(15, 'full', { bit: true }), 'retired')
  assert.equal(b(1, 'delta', { bit: true }), 'retired')
  read(null, 'waiting')
  aAgain(0, 'full', { bit: true })
  read(true, 'known')
})

test('a second view has its own baseline · one source change does not invalidate both', () => {
  const left = adapter(), right = adapter()
  left.bind()(1, 'full', { bit: true })
  const send = right.bind()
  send(1, 'full', { bit: false })
  left.bind()
  send(2, 'delta', {})
  assert.deepEqual([left.read().useBackup, right.read().useBackup], [null, false])
})

test('independent latest values can imply a condition that never occurred together', () => {
  // Known real order in this constructed example. Only per-port order reaches the consumer.
  const actual = [[true, false], [false, false], [false, true]]
  assert.equal(actual.some(([moving, blocked]) => moving && blocked), false)
  const [moving] = actual[0], [, blocked] = actual[2]
  assert.equal(moving && blocked, true)
  // The same per-port histories also admit an overlapping order.
  const other = [[true, false], [true, true], [false, true]]
  const changes = (trace, i) => trace.map(pair => pair[i]).filter((v, k, seq) => !k || v !== seq[k - 1])
  for (const i of [0, 1]) assert.deepEqual(changes(actual, i), changes(other, i))
})
