import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, extname } from 'node:path'
import { tmpdir } from 'node:os'
import { read } from './read.mjs'
import { check, catalog } from './check.mjs'
import { replay, trace, proof, sample } from './replay.mjs'
import { source, formats } from './trial.mjs'
import { grades } from './grade.mjs'
import { appendDefinition, apply, extract, keyFor, rebind, region, rename, replace } from './edits.mjs'

const load = (f, text = source(f)) => check(read(f, text))
const full = (plan) => trace(plan).frames
const root = 'Transfer/transfer/'
function edits(plan) {
  const target = keyFor(plan, 'Station', 'p2')
  const line = keyFor(plan, 'Branch', 'discharge')
  const batch = load(plan.format, region(plan))
  const refs = rename(batch, 'Station', 'b', 'center')
  assert.equal(refs.length, 28)
  const patch = rebind(plan, 'Station', 'p2', 'drive', 'c.rpm')
  return {
    move: apply(plan.text, [replace(plan, target + '.at', '[73, 148]')]),
    rebind: apply(plan.text, [patch]),
    ink: apply(plan.text, [replace(plan, target + '.ink', '"#cc7700"')]),
    bend: apply(plan.text, [replace(plan, line + '.route', '"C104 12 116 52 164 52 H317"')]),
    rename: apply(plan.text, rename(plan, 'Pump', 'speed', 'shaftSpeed')),
    extract: extract(plan),
    region: batch.text,
    batch: apply(batch.text, refs),
  }
}

function exercise(plan, frames) {
  const p1 = root + 'p1/',
    p2 = root + 'p2/'
  const mark = (tick, id) => frames[tick].marks[p1 + id]
  assert.equal(mark(16, 'gate/position').text, 'OPEN')
  assert.equal(mark(16, 'stream/trail').rate, 0)
  assert.equal(mark(20, 'stream/trail').rate, null)
  assert.equal(mark(24, 'stream/trail').rate, 0)
  assert.equal(mark(22, 'stream/trail').phase, mark(24, 'stream/trail').phase)
  assert.equal(mark(22, 'pump/rotor').phase, mark(24, 'pump/rotor').phase)
  assert.equal(mark(5, 'stream/trail').phase, 116.1)
  assert.ok(mark(34, 'stream/trail').phase < mark(32, 'stream/trail').phase)
  assert.equal(mark(36, 'stream/trail').power, null)
  assert.equal(mark(36, 'stream/trail').rate, -52 * 1.2)
  assert.equal(mark(36, 'discharge').bow, null)
  assert.equal(mark(40, 'discharge').bow, 0)
  assert.equal(frames[36].marks['Transfer/detail/pt'].text, null)
  assert.equal(frames[40].marks['Transfer/detail/pt'].text, '0.00 MPa')
  assert.equal(frames[32].marks['Transfer/reserve/liquid'].fraction, null)
  assert.equal(frames[36].marks['Transfer/reserve/limit'].text, null)
  assert.ok(Math.abs(frames[36].marks['Transfer/reserve/liquid'].fraction - 0.54) < 1e-12)
  assert.equal(
    frames[36].marks['Transfer/reserve/liquid'].fraction,
    frames[28].marks['Transfer/reserve/liquid'].fraction,
  )
  assert.equal(frames[0].routes[p2 + 'pump/housing'], 'inspect')
  const e = edits(plan)
  const changed = Object.fromEntries(Object.entries(e).map(([k, v]) => [k, load(plan.format, v)]))
  const next = full(changed.rebind)
  assert.equal(next[0].scopes[p2 + 'pump'].speed, sample(0).south.rpm)
  assert.equal(next[0].scopes[p2 + 'pump'].flow, sample(0).middle.flow)
  assert.deepEqual(next[0].marks[p1 + 'pump/rotor'], frames[0].marks[p1 + 'pump/rotor'])
  assert.equal(full(changed.ink)[0].marks[p2 + 'pump/rotor'].fill, '#cc7700')
  assert.equal(full(changed.move)[0].marks[p2 + 'pump/rotor'].offset[1], 208)
  for (const name of ['move', 'bend', 'ink', 'rename', 'extract']) {
    const replayed = full(changed[name])
    for (const [i, frame] of replayed.entries()) {
      const rotor = p2 + 'pump/' + (name === 'extract' ? 'blade/' : '') + 'rotor'
      assert.equal(frame.marks[rotor].phase, frames[i].marks[p2 + 'pump/rotor'].phase)
      assert.equal(frame.marks[p2 + 'stream/trail'].phase, frames[i].marks[p2 + 'stream/trail'].phase)
      assert.deepEqual(frame.routes, frames[i].routes)
    }
  }
  for (const k of ['region', 'batch']) {
    const large = replay(changed[k], 'Region')
    const data = large.step(0, sample(0))
    assert.equal(Object.keys(data.routes).length, 72)
    for (let i = 0; i < 24; i++)
      assert.equal(data.scopes['Region/station' + i + '/p2/pump'].speed, sample(0).middle.rpm)
  }
  return { e, models: Object.values(changed).map((p) => p.model) }
}

function mistakes(plan) {
  const { format: f, text } = plan
  const bind = (owner, id, k, v) => apply(text, [rebind(plan, owner, id, k, v)])
  const drive = (v) => bind('Station', 'p2', 'drive', v)
  const bad = [
    [drive('b.flow'), /Expected rpm, got m3h/],
    [drive('absent.rpm'), /Unresolved absent/],
    [drive('b.motor'), /Unknown member/],
    [drive('b.rpm +'), /Invalid expression/],
    [drive('b.rpm = c.rpm'), /Unsupported expression/],
    [drive('choose(b.run, b.rpm, b.flow)'), /Expected rpm, got m3h/],
    [bind('Pump', 'rotor', 'rate', 'spin(flow, 0.1)'), /Expected rpm, got m3h/],
    [bind('Tank', 'limit', 'text', "choose(level >= high, 'OK', level)"), /Expected string/],
    [bind('Tank', 'liquid', 'fraction', 'network(level)'), /Unknown helper/],
    [text.replace('signedArrows', 'blank'), /Expected fallback/],
    [text.replace('FlowLight', 'Current'), /Recursive/],
    [text.replace('pump.out', 'pump.gone'), /Missing anchor/],
    [text.replace('FlowLight', 'UnknownPaint'), /Unknown capability/],
    [text.replace('spin(speed, 0.1)', 'spin(speed, 0.1) junk'), /trailing/],
    [bind('Branch', 'gate', 'open', 'line.flow'), /Expected bool/],
    [text.replace('housing', 'speedReadout'), /Duplicate object|Bad target/],
  ]
  for (const [src, reason] of bad) assert.throws(() => load(f, src), reason)
  try {
    load(f, bad[0][0])
  } catch (e) {
    console.log(e.message)
  }
  // A plausible wrong train has the right type. Only the requested-delta test can reject it.
  const wrong = load(f, drive('a.rpm'))
  assert.notEqual(full(wrong)[0].scopes[root + 'p2/pump'].speed, sample(0).south.rpm)
  // Recoverable text and undo are deliberately exercised separately from semantic equality.
  const original = plan.text.replaceAll('\n', '\r\n')
  const before = load(f, original)
  const patch = rebind(before, 'Station', 'p2', 'drive', 'c.rpm')
  const after = apply(original, [patch])
  assert.equal(after, original.replace('b.rpm', 'c.rpm'))
  assert.throws(() => apply(after, [patch]), /Stale/)
  const undo = apply(after, [rebind(load(f, after), 'Station', 'p2', 'drive', 'b.rpm')])
  assert.equal(undo, original)
  assert.equal(apply(undo, [patch]), after)
  const invalid = bad[3][0]
  assert.throws(() => load(f, invalid))
  assert.deepEqual(load(f, invalid.replace('b.rpm +', 'b.rpm')).model, plan.model)
  if (f === 'jsonc') {
    const escaped = text.replace('spin(speed', 'spin(\\u0073peed')
    const parsed = load(f, escaped)
    const renamed = apply(escaped, rename(parsed, 'Pump', 'speed', 'shaftSpeed'))
    assert.ok(renamed.includes('spin(shaftSpeed, 0.1)'))
    load(f, renamed)
  }
  return bad.length
}

function future(plan) {
  const effect = { type: 'Mist', id: 'spray', tint: '#488888', bind: { source: 'flow' } }
  const text = appendDefinition(
    plan,
    'Spray',
    'component',
    { flow: 'm3h' },
    [effect],
    '  Mist spray {\n    tint: "#488888"\n    source <- flow\n  }',
  )
  const parsed = read(plan.format, text)
  assert.throws(() => check(parsed), /Unknown capability Mist/)
  const descriptor = { extension: 'lab.mist@1', requires: ['particles'], fields: { source: 'm3h', tint: 'color' } }
  const supported = check(parsed, { ...catalog, Mist: descriptor })
  assert.equal(supported.text, text)
  // A source-only edit should be possible even with no implementation present.
  const patch = rebind(parsed, 'Station', 'p2', 'drive', 'c.rpm')
  const moved = apply(text, [patch])
  assert.equal(moved, text.replace('b.rpm', 'c.rpm'))
  assert.throws(
    () => check(parsed, { ...catalog, Mist: { ...descriptor, fields: { ...descriptor.fields, source: 'MPa' } } }),
    /Expected MPa/,
  )
  return supported.model
}

function merge(plan, e) {
  const cwd = mkdtempSync(join(tmpdir(), 'dsj-merge-'))
  try {
    const paths = [e.move, plan.text, e.rebind].map((v, i) => {
      const file = join(cwd, String(i))
      writeFileSync(file, v)
      return file
    })
    const result = spawnSync('git', ['merge-file', '-p', ...paths], { encoding: 'utf8' })
    assert.ok([0, 1].includes(result.status), result.stderr)
    if (result.status === 0) assert.equal(result.stdout, e.move.replace('b.rpm', 'c.rpm'))
    return result.status ? 'conflict' : 'clean'
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

function study() {
  let reference
  for (const format of formats) {
    const plan = load(format)
    const { frames, coverage } = trace(plan)
    assert.equal(coverage, plan.programs.size)
    const { e, models } = exercise(plan, frames)
    const compared = { model: plan.model, frames, models, extension: future(plan) }
    if (reference) assert.deepEqual(compared, reference)
    reference = compared
    assert.equal(proof(plan, frames), readFileSync('proof.svg', 'utf8'))
    console.log(
      format,
      coverage,
      'expressions,',
      frames.length,
      'frames,',
      mistakes(plan),
      'rejected, Git',
      merge(plan, e),
    )
  }
  const results = grades()
  assert.equal(results.filter((r) => r.task === 'edit' && r.result === 'valid, unchanged').length, 3)
  assert.equal(results.filter((r) => r.result.startsWith('rejected')).length, 7)
  for (const r of results) console.log(r.format, r.task, r.result)
  assert.deepEqual(
    results.filter((r) => r.result === 'pass').map((r) => r.format + '.' + r.task),
    ['jsonc.example', 'dsj.example', 'jsonc.repair', 'dsj.repair', 'yaml.repair'],
  )
  console.log('Three models, replays, edits, capability checks and proof views agree.')
}

const [, , command, arg, task] = process.argv
if (!command) study()
else if (command === 'edit') {
  const result = edits(load(arg))
  assert.ok(Object.hasOwn(result, task), Object.keys(result).join(', '))
  process.stdout.write(result[task])
} else if (['check', 'preview', 'inspect'].includes(command)) {
  let plan
  const format = extname(arg).slice(1)
  if (!formats.includes(format)) throw Error('Expected .dsj, .jsonc or .yaml')
  try {
    plan = load(format, readFileSync(arg, 'utf8'))
  } catch (e) {
    console.error(arg + e.message.replace(new RegExp('^' + format), ''))
    process.exit(1)
  }
  if (command === 'preview') process.stdout.write(proof(plan, full(plan)))
  if (command === 'check') console.log(arg, plan.programs.size, 'expressions checked')
  if (command === 'inspect')
    console.log(
      JSON.stringify(
        [...plan.programs.values()].map(({ path, label, type, refs }) => ({
          path,
          label,
          type,
          span: plan.locate(path),
          refs,
        })),
        null,
        2,
      ),
    )
} else throw Error('Unknown trial')
