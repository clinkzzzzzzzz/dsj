import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { apply } from '../language/edits.mjs'
import { replay, sample } from '../language/replay.mjs'
import { original, open, entry, east, west, rewired, revised, move, prepare, generate } from './handoff.mjs'
import { project } from './projection.mjs'

test('the earlier checked object cannot travel by ordinary JSON serialization', () => {
  const source = open(revised)
  assert.throws(() => structuredClone(source), { name: 'DataCloneError' })
  assert.deepEqual(JSON.parse(JSON.stringify(source)).programs, {})
  assert.equal(JSON.parse(JSON.stringify([...source.programs.values()]))[0].get, undefined)
  const data = prepare(revised)
  assert.deepEqual(prepare(revised), data)
  assert.deepEqual(JSON.parse(JSON.stringify(data)), data)
  assert.deepEqual(Object.keys(data.model.definitions), ['TreatmentPlant', 'PumpStation', 'Branch', 'Current', 'Pump', 'Valve'])
  assert.equal(data.programs.length, 28)
})

test('source edits keep a text-only conditional and point back to its new range', () => {
  const { edited, undo } = move(rewired, 44)
  assert.equal(apply(edited, [undo]), rewired)
  assert.throws(() => apply(move(rewired, 45).edited, [undo]), /Stale/)
  assert.throws(() => prepare(revised.replace('south.rpm, middle.rpm', 'south.flow, middle.rpm')), /Expected m3h, got rpm/)
  const range = text => prepare(text).programs.find(p => p.label === 'TreatmentPlant.east.rightSpeed').span
  assert.equal(edited.slice(range(edited).start, range(edited).end), 'choose(useBackup, south.rpm, middle.rpm)')
  const annotated = '// Additional note\n' + edited
  assert.notEqual(range(annotated).start, range(edited).start)
  const input = { ...sample(1), useBackup: false }
  assert.deepEqual(project(prepare(annotated))(0, input), project(prepare(edited))(0, input))
})

test('two deliveries × two revisions × three selector values × 48 frames match the existing replay', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dsj-modules-'))
  try {
    for (const [index, text] of [original, revised].entries()) {
      const data = prepare(text)
      const module = join(dir, index + '.mjs')
      await writeFile(module, generate(data))
      const built = await import(pathToFileURL(module))
      for (const useBackup of [false, true, null]) {
        const ref = replay(open(text), entry)
        const inert = project(JSON.parse(JSON.stringify(data)))
        const compiled = project(built.work, built.readers)
        for (let i = 0; i < 48; i++) {
          const input = { ...sample(Math.floor(i / 4)), useBackup }
          const { marks, routes } = ref.step(i / 4, input)
          assert.equal(Object.keys(marks).length, 40)
          assert.equal(Object.keys(routes).length, 4)
          const a = inert(i / 4, input), b = compiled(i / 4, input)
          assert.deepEqual(a, b)
          assert.deepEqual({ marks: a.marks, routes: a.routes }, { marks, routes })
          const reads = useBackup === null ? [] : [useBackup ? 'south.rpm' : 'middle.rpm']
          assert.deepEqual(a.actual, index ? ['useBackup', ...reads] : ['middle.rpm'])
        }
      }
    }
  } finally {
    await rm(dir, { recursive: true })
  }
})

test('a dormant rebind changes no mark until the selector changes · equal values can change the read', () => {
  const a = project(prepare(original)), b = project(prepare(rewired))
  for (let t = 0; t < 12; t++) {
    const input = { ...sample(t), useBackup: false }
    assert.deepEqual(a(t, input).marks, b(t, input).marks)
  }
  const same = sample(4)
  same.south.rpm = same.middle.rpm
  const x = b(12, { ...same, useBackup: false }), y = b(12, { ...same, useBackup: true })
  assert.deepEqual(x.marks, y.marks)
  assert.notDeepEqual(x.actual, y.actual)
  const changed = b(13, { ...sample(4), useBackup: true })
  assert.equal(changed.marks[east + '/speedReadout'].text, '600 rpm')
  assert.equal(changed.marks[west + '/speedReadout'].text, '1010 rpm')
  assert.equal(changed.marks[east + '/meter'].text, '55 m³/h')
  assert.equal(changed.marks[east + '/rotor'].phase, x.marks[east + '/rotor'].phase + 101)
})

test('a missing required selector is not a negative answer · an incomplete snapshot changes later motion', () => {
  const absent = sample(4) // the old producer has no useBackup channel
  const known = { ...absent, useBackup: true }
  const missing = { ...absent, useBackup: null }
  const rate = frame => frame.marks[east + '/speedReadout'].text
  // Characterize a mistake shared by the original checker/replay and the projection.
  // The missing field reads as undefined. Only explicit null takes the unknown branch.
  for (const step of [replay(open(revised), entry).step, project(prepare(revised))]) {
    assert.equal(rate(step(0, absent)), '1010 rpm')
    assert.equal(rate(step(0, missing)), null)
  }
  const raw = project(prepare(revised)), explicit = project(prepare(revised))
  raw(0, absent)
  explicit(0, missing)
  const wrong = raw(1, known), recovered = explicit(1, known)
  assert.equal(rate(wrong), '600 rpm')
  assert.equal(rate(recovered), '600 rpm')
  assert.equal(wrong.marks[east + '/rotor'].phase - recovered.marks[east + '/rotor'].phase, 101)
  // For a declared delta within the same uninterrupted stream, omitted means
  // unchanged. An initial snapshot or a new source cannot assume that baseline.
  const delta = project(prepare(revised))
  delta(0, known)
  assert.equal(rate(delta(1, { ...known, ...absent })), '600 rpm')
  assert.equal(rate(delta(2, { ...known, ...missing })), null)
})

test('hand-calculated acceptance example · a change of source, zero, loss, recovery and reversal', async () => {
  const cases = JSON.parse(await readFile(new URL('shaft-cases.json', import.meta.url), 'utf8'))
  const step = project(prepare(revised))
  for (const row of cases) {
    const input = sample(4)
    input.useBackup = row.backup
    input.middle.rpm = row.mainRpm
    input.south.rpm = row.spareRpm
    const { marks, actual } = step(row.second, input)
    assert.deepEqual(actual, row.source ? ['useBackup', row.source] : ['useBackup'])
    assert.equal(marks[east + '/speedReadout'].text, row.shownRpm === null ? null : row.shownRpm + ' rpm')
    assert.equal(marks[east + '/rotor'].phase, row.degrees)
    assert.equal(marks[west + '/speedReadout'].text, '600 rpm')
    assert.equal(marks[east + '/meter'].text, '55 m³/h')
  }
})
