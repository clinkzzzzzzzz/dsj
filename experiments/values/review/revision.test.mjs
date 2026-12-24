import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { read } from '../../language/read.mjs'
import { check } from '../../language/check.mjs'
import { apply, rebind } from '../../language/edits.mjs'
import { replay, sample, trace } from '../../language/replay.mjs'

const source = readFileSync(new URL('../../language/water.dsj', import.meta.url), 'utf8')
const open = (text) => check(read('dsj', text))

test('two disjoint valid edits retarget a dormant connection through a caller', () => {
  const base = open(source)
  // A wants the SOUTH tachometer on coast. B wants Station.c moved to NORTH.
  const a = rebind(base, 'Station', 'p2', 'drive', 'choose(b.run, b.rpm, c.rpm)')
  const b = rebind(base, 'Transfer', 'transfer', 'c', 'north')
  const first = open(apply(source, [a]))
  const second = open(apply(source, [b]))
  const combined = open(apply(source, [a, b]))
  // The same target and old expression are still present on B's revision.
  assert.deepEqual(rebind(second, 'Station', 'p2', 'drive', a.value), a)
  assert.equal(apply(second.text, [a]), combined.text)
  assert.deepEqual(trace(first).frames, trace(base).frames)
  assert.equal(trace(combined).frames.length, 48)
  assert.deepEqual(trace(combined).frames, trace(second).frames)
  const pump = 'Transfer/transfer/p2/pump/'
  function witness(plan) {
    const input = sample(4)
    input.middle.run = false
    const { marks } = replay(plan).step(0, input)
    return [marks[pump + 'speedReadout'].text, marks[pump + 'meter'].text]
  }
  const [before, meter] = witness(first)
  const [after, sameMeter] = witness(combined)
  assert.deepEqual([before, after, meter, sameMeter], ['600 rpm', '0 rpm', '55 m³/h', '55 m³/h'])
  // An edit contract for this particular placement. No general reference resolver.
  const association = (plan) =>
    plan.model.definitions.Transfer.objects.find((o) => o.id === 'transfer').bind.c
  assert.equal(association(first), 'south')
  assert.equal(association(combined), 'north')
  // A different contract, "follow train c wherever it is mapped", would accept that same change.
  const rule = (plan) => plan.model.definitions.Station.objects.find((o) => o.id === 'p2').bind.drive
  assert.equal(rule(combined), rule(first))
})
