import { isDeepStrictEqual as same } from 'node:util'
import { readFileSync } from 'node:fs'
import { read } from './read.mjs'
import { check } from './check.mjs'
import { source, chat, hash, formats, tasks } from './trial.mjs'
import { apply, rebind } from './edits.mjs'
import { replay, sample } from './replay.mjs'

const meter = {
  kind: 'component',
  inputs: { pressure: 'MPa' },
  objects: [{ type: 'Text', id: 'label', at: [12, 40], missing: 'NO DATA', bind: { text: 'show(pressure)' } }],
}
function grade({ format, task, answer }) {
  const base = check(read(format, source(format)))
  const snippet = answer.replace(/^```[^\n]*\n([\s\S]*)\n```$/, '$1')
  const edit = ['edit', 'repair', 'diagnose'].includes(task)
  const expected = structuredClone(base.model)
  if (edit && task !== 'diagnose')
    expected.definitions.Station.objects.find((o) => o.id === 'p2').bind.drive = 'c.rpm'
  if (!edit) expected.definitions.Meter = meter
  let candidate
  if (task === 'repair' || task === 'diagnose') {
    const original = task === 'repair' ? base : read(format, base.text.replace('b.rpm', 'b.flow'))
    const patch = rebind(original, 'Station', 'p2', 'drive', snippet)
    candidate = read(format, apply(original.text, [patch]))
  } else {
    // Insert the declaration in the same library. No changes to the model reply beyond one fence.
    const wrapped = {
      jsonc: '{"records":{},"definitions":' + snippet + '}',
      dsj: snippet,
      yaml:
        'records: {}\ndefinitions:\n' +
        snippet
          .split('\n')
          .map((l) => '  ' + l)
          .join('\n'),
    }[format]
    candidate = read(format, wrapped)
    candidate.model.records = { ...base.model.records, ...candidate.model.records }
    candidate.model.definitions = { ...base.model.definitions, ...candidate.model.definitions }
  }
  const plan = check(candidate)
  if (!same(candidate.model, expected))
    return same(candidate.model, base.model) ? 'valid, unchanged' : 'valid, wrong change'
  const frame = replay(plan, edit ? 'Transfer' : 'Meter').step(0, edit ? sample(0) : { pressure: 0.5 })
  const ok = edit
    ? frame.scopes['Transfer/transfer/p2/pump'].speed === sample(0)[task === 'diagnose' ? 'middle' : 'south'].rpm
    : frame.marks['Meter/label'].text === '0.50 MPa'
  return ok ? 'pass' : 'replay mismatch'
}

export function grades(file = 'replies.json') {
  const replies = JSON.parse(readFileSync(file, 'utf8'))
  return tasks.flatMap((task) =>
    formats.map((format) => {
      const item = replies.find((s) => s.format === format && s.task === task)
      if (!item || hash(chat(format, task)) !== item.promptHash)
        throw Error('Missing sample or changed prompt ' + format + ' ' + task)
      let result
      try {
        result = grade(item)
      } catch (e) {
        result = 'rejected · ' + e.message
      }
      return { format, task, fenced: item.answer.startsWith('```'), result }
    }),
  )
}
if (process.argv[1]?.endsWith('grade.mjs'))
  for (const row of grades(process.argv[2])) console.log(row.format, row.task, row.result)
