// Deliberately small counterexamples. The source edits below use the unchanged Phase I reader.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { read } from '../language/read.mjs'
import { check } from '../language/check.mjs'
import { apply, keyFor, rebind } from '../language/edits.mjs'
import { replay, sample, trace } from '../language/replay.mjs'

const source = readFileSync(new URL('../language/water.dsj', import.meta.url), 'utf8')
const open = (text) => check(read('dsj', text))
const station = open(source)

test('a type check, the same potential reads and all 48 frames miss a wrong fallback', () => {
  // Commission a selector. Running reads C. Coasting must still show measured B.
  const change = (expression) => {
    const patch = rebind(station, 'Station', 'p2', 'drive', expression)
    assert.equal(patch.old, 'b.rpm')
    const plan = open(apply(source, [patch]))
    const undo = rebind(plan, 'Station', 'p2', 'drive', patch.old)
    assert.equal(apply(plan.text, [undo]), source)
    return plan
  }
  const intended = change('choose(b.run, c.rpm, b.rpm)')
  const mistaken = change('choose(b.run, c.rpm, b.rpm * 0)')
  const path = keyFor(station, 'Station', 'p2') + '.bind.drive'
  const reads = (plan) => plan.programs.get(path).refs.map((r) => r.name)
  assert.deepEqual(reads(intended), ['b', 'c', 'b'])
  assert.deepEqual(reads(mistaken), reads(intended))
  // Also observe the exact Train fields actually touched on both branches.
  function probe(plan, run) {
    const { middle, south } = sample(4)
    const fields = []
    const observe = (name, train) =>
      new Proxy(train, {
        get(obj, key) {
          fields.push(name + '.' + key)
          return obj[key]
        },
      })
    const drive = plan.programs.get(path).get({
      b: observe('b', { ...middle, run }),
      c: observe('c', south),
    })
    return { fields, drive }
  }
  for (const run of [true, false, null]) {
    const good = probe(intended, run)
    const bad = probe(mistaken, run)
    assert.deepEqual(bad.fields, good.fields)
    assert.deepEqual(good.fields, run === null ? ['b.run'] : ['b.run', run ? 'c.rpm' : 'b.rpm'])
    assert.equal(good.drive, run === null ? null : run ? 600 : 1010)
    assert.equal(bad.drive, run === false ? 0 : good.drive)
  }
  const expected = trace(intended).frames
  assert.equal(expected.length, 48)
  assert.deepEqual(trace(mistaken).frames, expected)
  assert.notDeepEqual(trace(station).frames, expected)

  const input = sample(4)
  input.middle.run = false
  function view(plan) {
    const { marks } = replay(plan).step(0, input)
    const pump = 'Transfer/transfer/p2/pump/'
    return ['rotor', 'speedReadout', 'meter'].map((name) => {
      const mark = marks[pump + name]
      return mark.rate ?? mark.text
    })
  }
  assert.deepEqual(view(intended), [101, '1010 rpm', '55 m³/h'])
  assert.deepEqual(view(mistaken), [0, '0 rpm', '55 m³/h'])
  // The missing B result may not poison the selected C reading.
  input.middle.run = true
  input.middle.rpm = null
  assert.deepEqual(view(intended), [60, '600 rpm', '55 m³/h'])
})

test('three radius edits agree at the pointer and differ at zero and on loss', () => {
  // Handwritten inverse. Only a designated gain can be edited through the handle.
  const start = { revision: 4, source: 'L1', level: 10, quality: 'good', writable: 'gain' }
  function edit(now, target) {
    if (now.revision !== start.revision || now.source !== start.source) throw Error('changed writer')
    if (now.writable !== 'gain') throw Error('read only')
    if (now.quality !== 'good' || !(now.level > 0)) throw Error('no inverse')
    if (now.level !== start.level) throw Error('changed basis')
    const gain = target / now.level
    if (!(gain > 0 && gain <= 5)) throw Error('gain outside range')
    return gain
  }
  const gain = edit(start, 24)
  const offset = 24 - start.level * 2
  const outcomes = [10, 5, 0, null].map((level) => [
    level === null ? null : level * gain,
    level === null ? null : level * 2 + offset,
    24,
  ])
  assert.deepEqual(outcomes, [
    [24, 24, 24],
    [12, 14, 24],
    [0, 4, 24],
    [null, null, 24],
  ])
  for (const [change, cause] of [
    [{ revision: 5 }, /writer/],
    [{ source: 'L2' }, /writer/],
    [{ writable: 'level' }, /read only/],
    [{ quality: 'stale' }, /inverse/],
    [{ level: 0 }, /inverse/],
    [{ level: 11 }, /basis/],
  ])
    assert.throws(() => edit({ ...start, ...change }, 24), cause)
  assert.throws(() => edit(start, 51), /range/)
})
