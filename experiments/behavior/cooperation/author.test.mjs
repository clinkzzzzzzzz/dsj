import test from 'node:test'
import assert from 'node:assert/strict'
import bench from './rules.js'

const travel = [
  ['on', 'off', 'travel', 'approach', 1, 2],
  ['off', 'off', 'travel', 'approach', 0, 1],
  ['?', 'off', 'travel', 'unknown'],
  ['*', 'on', 'travel', 'set', 0],
  ['*', '?', 'travel', 'unknown'],
]
const flash = ['*', 'on', 'light', 'pulse', 1, 1]
const other = [['*', 'off', 'light', 'set', 0], ['*', '?', 'light', 'unknown']]
const rows = [...travel, flash, ...other]
const inputs = bench.states.flatMap(a => bench.states.map(b => [a, b]))

test('a broad start rule also covers a fault and an unavailable fault', () => {
  assert.deepEqual(bench.check(rows), [])
  const wide = structuredClone(rows)
  wide[0][1] = '*'
  assert.deepEqual(bench.check(wide), [
    'travel · on · on · overlap 1 + 4', 'travel · on · ? · overlap 1 + 5',
  ])
  assert.deepEqual(bench.check(rows.filter(row => row[0] !== '?')), ['travel · ? · off · no rule'])
  assert.throws(() => bench.check([...rows, ['*', '*', 'light', 'future']]))
})

test('split one row into three · nine identical snapshots, six different transitions', () => {
  const split = [...travel, ...bench.states.map(a => [a, ...flash.slice(1)]), ...other]
  assert.deepEqual(bench.check(split), [])
  const changed = []
  for (const first of inputs) {
    const light = (rules, events) => bench.sample(rules, events, 0.75, 'light').value
    assert.equal(light(rows, [[0, ...first]]), light(split, [[0, ...first]]))
    for (const next of inputs) {
      const events = [[0, ...first], [0.75, ...next]]
      assert.deepEqual(bench.sample(rows, events, 3, 'travel'), bench.sample(split, events, 3, 'travel'))
      const before = light(rows, events), after = light(split, events)
      if (before !== after) {
        assert.deepEqual([before, after], [0, 1])
        changed.push([...first, ...next])
      }
    }
  }
  assert.equal(changed.length, 6)
  assert.ok(changed.every(([a, b, c, d]) => b === 'on' && d === 'on' && a !== c))
})

test('identical pulse commands can also need distinct starts when the indicated source changes', () => {
  // Here the two inputs represent different fault sources. One clears at the
  // instant the other appears. A shared lamp always shows the chosen fault.
  const perSource = [
    ['on', '*', 'light', 'pulse', 1, 1],
    ['off', 'on', 'light', 'pulse', 1, 1],
    ['off', 'off', 'light', 'set', 0],
    ['off', '?', 'light', 'unknown'],
    ['?', '*', 'light', 'unknown'],
  ]
  assert.deepEqual(bench.check(perSource), [])
  const change = [[0, 'on', 'off'], [0.75, 'off', 'on']]
  const active = change.map(([t, a, b]) => [t, 'off', a === 'on' || b === 'on' ? 'on' : 'off'])
  const fromSource = bench.sample(perSource, change, 0.75, 'light')
  const continuous = bench.sample([flash, ...other], active, 0.75, 'light')
  assert.equal(fromSource.value, 1) // draw attention to the newly indicated fault
  assert.equal(continuous.value, 0) // continue the common "any fault" indication
})

test('full-scale ramps across all 729 three-snapshot histories · compare a quarter-second reference', () => {
  for (const first of inputs) for (const second of inputs) for (const third of inputs) {
    const events = [[0, ...first], [1, ...second], [1.5, ...third]]
    let area = 0, rate = 0
    for (let step = 0; step < 16; step++) {
      const [run, fault] = step < 4 ? first : step < 6 ? second : third
      if (fault === 'on') rate = 0
      else if (fault === '?' || run === '?') rate = null
      else {
        const from = rate ?? 0
        rate = run === 'on' ? Math.min(1, from + 0.125) : Math.max(0, from - 0.25)
        area += (from + rate) / 8
      }
    }
    const result = bench.sample(rows, events, 4, 'travel')
    assert.deepEqual([result.value, result.area], [rate, area], JSON.stringify(events))
  }
})

test('another author can exchange the roles of the two outputs', () => {
  const jog = [
    ['on', '*', 'travel', 'pulse', 0.5, 2],
    ['off', '*', 'travel', 'set', 0],
    ['?', '*', 'travel', 'unknown'],
    ['*', '*', 'light', 'approach', 1, 4],
  ]
  assert.deepEqual(bench.check(jog), [])
  const input = [[0, 'on', 'off'], [1.25, 'on', 'on']]
  assert.equal(bench.sample(jog, input, 1.5, 'travel').value, 0)
  assert.equal(bench.sample(jog, input, 2.5, 'travel').area, 0.75)
  assert.equal(bench.sample(jog, input, 1.5, 'light').value, 0.375)
})
