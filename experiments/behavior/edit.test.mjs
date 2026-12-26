import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { read } from '../language/read.mjs'
import { check } from '../language/check.mjs'
import { apply, replace } from '../language/edits.mjs'
import { replay, sample } from '../language/replay.mjs'

const source = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const plant = source('../language/water.dsj') + '\n' + source('../composition/twins.dsj')
const open = (text) => check(read('dsj', text))
const scale = 'definitions.Pump.options.tripScale'
function play(plan) {
  const player = replay(plan, 'TreatmentPlant')
  return Array.from({ length: 48 }, (_, i) => player.step(i / 4, sample(Math.floor(i / 4))))
}

test('edit the conditional motion parameter, reopen and verify the entire history', () => {
  const custom = plant
    .replace('input fault: bool', 'input fault: bool\n  option tripScale: number = 0.1')
    .replace('spin(speed, 0.1)', 'spin(speed, choose(fault, tripScale, 0.1))')
  const before = open(custom)
  const patch = replace(before, scale, '0.05') // Simulated single-field control.
  const after = open(apply(custom, [patch]))
  assert.equal(after.text, custom.replace('tripScale: number = 0.1', 'tripScale: number = 0.05'))
  assert.equal(apply(after.text, [replace(after, scale, patch.old)]), custom)

  const base = play(before), edited = play(after)
  const original = play(open(plant))
  const expected = ['east', 'west'].map((id) => 'TreatmentPlant/' + id + '/right/pump/rotor')
  for (const [i, frame] of edited.entries()) {
    assert.deepEqual(base[i].marks, original[i].marks)
    assert.deepEqual(frame.routes, original[i].routes)
    const changed = Object.keys(frame.marks).filter((path) =>
      !isDeepStrictEqual(frame.marks[path], base[i].marks[path]))
    assert.deepEqual(changed, i < 4 ? [] : expected)
    if (i >= 12) {
      for (const path of changed) {
        const { phase, ...rest } = frame.marks[path]
        const { phase: oldPhase, ...oldRest } = base[i].marks[path]
        assert.deepEqual(rest, oldRest)
        assert.equal(oldPhase - phase, 94.5)
      }
    }
  }
  const east = expected[0]
  assert.deepEqual([base[12].marks[east].phase, edited[12].marks[east].phase], [278, 183.5])

  // Equal arms are equivalent on this trace, but the new guard can itself be lost.
  const input = sample(0)
  input.middle.trip = null
  const rate = (plan) => replay(plan, 'TreatmentPlant').step(0, input).marks[east].rate
  assert.deepEqual([rate(open(plant)), rate(before)], [89, null])
})
