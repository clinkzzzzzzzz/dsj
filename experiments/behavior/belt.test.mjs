import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { readFileSync, writeFileSync } from 'node:fs'
import test from 'node:test'
import { chart } from './belt-chart.mjs'

// An idealized reversible belt. Each row settles the previous second of travel,
// then reports distinct spots at the inlet. A gap breaks position continuity.
const arrivals = [['a'], ['b'], ['c', 'd']]
const rows = (moves) => [0, ...moves].map((distance, t) => ({ distance, spots: arrivals[t] ?? [] }))
const inView = (x) => x >= 0 && x <= 4

// Ask an archive for the picture at one boundary, in any seek order.
function seek(trace, time) {
  const hits = [], unknown = []
  for (let i = 0; i <= time; i++) {
    const intervals = trace.slice(i + 1, time + 1).map((row) => row.distance)
    for (const id of trace[i].spots) {
      if (intervals.includes(null)) unknown.push(id)
      else {
        const x = intervals.reduce((a, b) => a + b, 0)
        if (inView(x)) hits.push([id, x])
      }
    }
  }
  return { hits, unknown }
}

// Alternatively, advance once per interval and remember where each spot began.
function follow(trace, prune = false) {
  let travel = 0
  const origins = new Map(), unknown = []
  return trace.map(({ distance, spots }) => {
    if (distance === null) {
      unknown.push(...origins.keys())
      origins.clear()
      travel = 0
    } else travel += distance
    for (const id of spots) origins.set(id, travel)
    const hits = []
    for (const [id, origin] of origins) {
      const x = travel - origin
      if (inView(x)) hits.push([id, x])
      else if (prune) origins.delete(id)
    }
    return { hits, unknown: [...unknown] }
  })
}

test('identical spots can coincide, leave the view and return', () => {
  const trace = rows([2, 2, 2, -2, null, 2])
  const frames = follow(trace)
  assert.deepEqual(frames[3].hits, [['b', 4], ['c', 2], ['d', 2]])
  assert.deepEqual(frames[4].hits, [['a', 4], ['b', 2], ['c', 0], ['d', 0]])
  assert.deepEqual(follow(trace, true)[4].hits, frames[4].hits.slice(1))
  assert.deepEqual(frames[6], { hits: [], unknown: ['a', 'b', 'c', 'd'] })
  for (const t of [6, 4, 0, 3, 2, 1, 5]) assert.deepEqual(seek(trace, t), frames[t])
  const file = new URL('belt.svg', import.meta.url)
  const svg = chart(frames, follow(trace, true))
  if (process.argv.includes('--write')) writeFileSync(file, svg)
  assert.equal(readFileSync(file, 'utf8'), svg)
})

test('enumerate five intervals, counting a path once if it ever loses a visible hit', () => {
  let lost = 0
  for (let i = 0; i < 4 ** 5; i++) {
    const moves = Array.from({ length: 5 }, (_, j) => [-2, 0, 2, null][(i >> (2 * j)) & 3])
    const trace = rows(moves)
    const steps = follow(trace)
    const pruned = follow(trace, true)
    for (let t = 0; t < trace.length; t++) assert.deepEqual(steps[t], seek(trace, t))
    if (steps.some((step, t) => step.hits.length !== pruned[t].hits.length)) lost++
  }
  assert.equal(lost, 273)
})

test('same current travel, rate and arrivals need different earlier origins', () => {
  const a = follow(rows([2, 0, 0])).at(-1)
  const b = follow(rows([0, 2, 0])).at(-1)
  assert.deepEqual(a.hits, [['a', 2], ['b', 0], ['c', 0], ['d', 0]])
  assert.deepEqual(b.hits, [['a', 2], ['b', 2], ['c', 0], ['d', 0]])
})

test('two views can share travel while measuring from different local zeros', () => {
  // Compare station-owned travel with travel starting anew at the first reader.
  // This source sends increments and offers no archive or absolute position.
  function trial(stationOwns) {
    const line = new EventEmitter()
    let travel = 0, readers = 0
    const advance = (dx) => { travel += dx }
    if (stationOwns) line.on('move', advance)
    function attach() {
      if (++readers === 1 && !stationOwns) {
        travel = 0
        line.on('move', advance)
      }
      let zero = 0
      return {
        read: () => travel - zero,
        reset() { zero = travel },
        leave() {
          if (--readers === 0 && !stationOwns) line.off('move', advance)
        },
      }
    }
    const detail = attach(), overview = attach()
    assert.equal(line.listenerCount('move'), 1)
    line.emit('move', 2)
    detail.reset()
    line.emit('move', 2)
    assert.deepEqual([detail.read(), overview.read()], [2, 4])
    detail.leave()
    line.emit('move', 2)
    assert.equal(overview.read(), 6)
    overview.leave()
    assert.equal(line.listenerCount('move'), Number(stationOwns))
    line.emit('move', -2)
    const reopened = attach()
    const result = reopened.read()
    reopened.leave()
    if (stationOwns) line.off('move', advance)
    assert.equal(line.listenerCount('move'), 0)
    return result
  }
  assert.deepEqual([trial(true), trial(false)], [4, 0])
})
