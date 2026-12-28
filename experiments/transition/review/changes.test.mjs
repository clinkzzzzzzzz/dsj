import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import bench from '../../behavior/cooperation/rules.js'
import { apply, rename } from '../../language/edits.mjs'
import { replay, sample } from '../../language/replay.mjs'
import { open, entry, original, revised, move, prepare, east } from '../handoff.mjs'
import { project, pumps } from '../projection.mjs'

test('unchanged range, bytes and valid syntax · undo moves west instead of east', () => {
  const { edited, undo } = move(original, 44)
  const stations = text => open(text).model.definitions[entry].objects.map(o => [o.id, o.bind.a, o.at[0]])
  assert.deepEqual(stations(edited), [['east', 'north', 44], ['west', 'south', 460]])
  const external = edited
    .replace(/PumpStation (east|west)/g, (_, id) => 'PumpStation ' + (id === 'east' ? 'west' : 'east'))
    .replace(/a <- (north|south)/g, (_, source) => 'a <- ' + (source === 'north' ? 'south' : 'north'))
  assert.deepEqual(stations(external), [['west', 'south', 44], ['east', 'north', 460]])
  assert.equal(external.slice(undo.start, undo.end), undo.old)
  assert.deepEqual(stations(apply(external, [undo])), [['west', 'south', 20], ['east', 'north', 460]])
  assert.equal(apply(edited, [undo]), original)
})

test('a public rename spans both buffers · a new caller defeats a previously complete patch set', () => {
  // The earlier reader uses one string. Split it into library and client at the work boundary.
  const split = text => [text.slice(0, text.indexOf('work TreatmentPlant')), text.slice(text.indexOf('work TreatmentPlant'))]
  const change = text => rename(open(text), 'PumpStation', 'rightSpeed', 'shaft')
  const [library, client] = split(original)
  const patches = change(original)
  const [nextLibrary, nextClient] = split(apply(original, patches))
  assert.doesNotThrow(() => open(nextLibrary + nextClient))
  assert.throws(() => open(nextLibrary + client), /rightSpeed|shaft/)
  assert.throws(() => open(library + nextClient), /rightSpeed|shaft/)
  const third = client.slice(client.indexOf('  PumpStation west'), client.lastIndexOf('}'))
  const enlarged = library + client.slice(0, client.lastIndexOf('}')) + third.replace('west', 'standby') + '}'
  assert.doesNotThrow(() => open(enlarged))
  const partial = apply(enlarged, patches) // every old range still matches
  assert.throws(() => open(partial), /rightSpeed|shaft/)
  const resolved = open(apply(enlarged, change(enlarged)))
  assert.equal(resolved.model.definitions[entry].objects[2].bind.shaft, 'middle.rpm')
})

test('a successful sample can miss a statically unsupported operation in a lazy branch', () => {
  const work = prepare(revised)
  const p = work.programs.find(p => p.label === 'TreatmentPlant.east.rightSpeed')
  p.code[2] = ['unsupported', ['literal', 1], ['literal', 2]]
  const step = project(work)
  const at = useBackup => ({ ...sample(4), useBackup })
  assert.equal(step(0, at(false)).marks[east + '/speedReadout'].text, '1010 rpm')
  assert.throws(() => step(1, at(true)), /Unexpected operation/)
})

test('all expected keys can be present and still silently supply a different program', () => {
  const data = prepare(revised)
  const key = 'TreatmentPlant.east.rightSpeed'
  const frame = work => project(work)(0, { ...sample(4), useBackup: true })
  const speed = work => frame(work).marks[east + '/speedReadout'].text
  const duplicate = prepare(original).programs.find(p => p.label === key)
  assert.equal(speed(data), '600 rpm')
  const mixed = { ...data, programs: [...data.programs, duplicate] }
  assert.equal(new Set(mixed.programs.map(p => p.path)).size, data.programs.length)
  assert.equal(speed(mixed), '1010 rpm')
  assert.equal(speed({ ...mixed, programs: [duplicate, ...data.programs] }), '600 rpm')
})

test('two sorting slots · 27 input triples check out, the reduced panel projects none', () => {
  const source = readFileSync(new URL('bins.dsj', import.meta.url), 'utf8')
  const prepared = prepare(source)
  assert.deepEqual(Object.keys(prepared.model.definitions), [entry, 'Slot'])
  const step = project(JSON.parse(JSON.stringify(prepared)))
  const reference = replay(open(source), entry)
  const cases = [true, false, null]
  // Rows are belt stopped, moving and unknown. Columns are full, empty and unknown.
  const expected = [['HOLD', 'HOLD', 'HOLD'], ['COLLECT', 'WAIT', null], [null, null, null]]
  let time = 0
  for (const beltStopped of cases) for (const upperFull of cases) for (const lowerFull of cases) {
    const input = { beltStopped, upperFull, lowerFull }
    const frame = step(time, input)
    assert.deepEqual(frame.marks, reference.step(time++, input).marks)
    for (const [slot, full] of [['upper', upperFull], ['lower', lowerFull]]) {
      assert.equal(frame.marks[entry + '/' + slot + '/message'].text,
        expected[cases.indexOf(beltStopped)][cases.indexOf(full)])
    }
    assert.deepEqual(pumps(frame), [])
  }
  assert.equal(time, 27)
})

test('a request to remember a short hold needs evidence beyond the final inputs', () => {
  const work = prepare(readFileSync(new URL('bins.dsj', import.meta.url), 'utf8'))
  function run(history) {
    const step = project(work)
    const frames = history.map((beltStopped, t) => step(t, { beltStopped, upperFull: true, lowerFull: false }))
    return { last: frames.at(-1), holdCount: history.filter((x, i) => x && !history[i - 1]).length }
  }
  const clear = run([false, false, false])
  const held = run([false, true, false])
  assert.deepEqual(clear.last, held.last)
  assert.deepEqual([clear.holdCount, held.holdCount], [0, 1])
})

test('a fading hold indication can be composed with the separate Phase II history operations', () => {
  const rows = [
    ['on', '*', 'light', 'set', 1],
    ['off', '*', 'light', 'approach', 0, 4],
    ['?', '*', 'light', 'unknown'],
  ]
  assert.deepEqual(bench.check(rows), [])
  const value = (middle, time) => bench.sample(rows,
    [[0, 'off', 'on'], [1, middle, 'on'], [2, 'off', 'on']], time, 'light').value
  assert.equal(value('off', 3), 0)
  assert.equal(value('on', 3), 0.75)
  assert.equal(value('on', 6), 0)
  assert.equal(value('?', 1.5), null)
})
