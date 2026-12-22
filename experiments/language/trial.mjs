// Optional local inference. No network or agents. A fresh llama.cpp process receives one card per sample.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { basename, dirname, resolve } from 'node:path'
import { createHash } from 'node:crypto'

export const formats = ['jsonc', 'dsj', 'yaml']
export const source = (format) => readFileSync('water.' + format, 'utf8')
export function block(format, name) {
  const file = source(format)
  const indent = { jsonc: 4, dsj: 0, yaml: 2 }[format]
  const header = { jsonc: '    "' + name + '": {', dsj: 'component ' + name + ' {', yaml: '  ' + name + ':' }[
    format
  ]
  const start = file.indexOf('\n' + header) + 1
  if (!start) throw Error(header)
  // These two examples are followed by a blank line in each structured file.
  const end = format === 'dsj' ? file.indexOf('\n}', start) + 2 : file.indexOf('\n\n', start)
  const content = file
    .slice(start, end)
    .replace(/,$/, '')
    .split('\n')
    .map((s) => s.slice(indent))
    .join('\n')
  return format === 'jsonc' ? '{\n' + content + '\n}' : content
}

const cards = {
  jsonc:
    'Write one JSONC object with a single definition name as key. Its value has "kind": "component", "inputs" mapping input names to type strings, and "objects" as an array. Each object has "type", "id", literal properties, and "bind" mapping dynamic properties to expression strings.',
  dsj: 'Write component Name { on a line, then input name: type on separate lines. An object starts with Type id { on a line. Inside it use property: literal or property <- expression, one per line. Close each block with } on its own line. No commas between lines, no semicolons.',
  yaml: 'Write a YAML mapping keyed by the definition name. Inside it put kind: component, inputs mapping names to types, objects as a sequence of mappings with type, id and literal properties, and wires as a sibling mapping object.property to expression strings.',
}
export const tasks = ['create', 'example', 'edit', 'repair', 'diagnose']
export function prompt(format, task) {
  const text =
    'Text objects require at (a pair), missing (a literal string), text (a dynamic string). Use double-quoted strings and [x, y] pairs. show(input) formats a measurement.'
  const request =
    'Create a component named Meter with only input pressure of type MPa. Give it one Text object named label at [12, 40] with text driven by show(pressure) and missing "NO DATA".'
  const edit =
    'Return this complete Station definition. Change only p2 drive to c.rpm. Keep p2 line connected to b. Preserve all other content including comments and formatting.\n' +
    block(format, 'Station')
  const example = task === 'example' ? 'A different example follows.\n' + block(format, 'Valve') + '\n' : ''
  if (task === 'diagnose')
    return (
      cards[format] +
      '\n' +
      block(format, 'Station').replace('b.rpm', 'b.flow') +
      '\nStation.p2.drive · Expected rpm, got m3h. Train members are flow (m3h), run (bool), trip (bool), rpm (rpm), pressure (MPa), valveOpen (bool). Fix the expression using the same train as p2.line. The editor has selected only the expression. Return its new bare value alone, without quotes, key or punctuation around it.'
    )
  if (task === 'repair')
    return (
      cards[format] +
      '\n' +
      block(format, 'Station') +
      '\nEdit check failed. Station.p2.drive still reads b.rpm. It must read c.rpm. Leave line connected to b. The editor has selected just the expression. Output its new bare value only, without quotes, key or punctuation around it.'
    )
  return cards[format] + '\n' + (task === 'edit' ? edit : text + '\n' + example + request)
}

export function chat(format, task) {
  const question = prompt(format, task)
  const instruction = 'Write the requested source only. No explanation or Markdown fences.'
  const input =
    '<|im_start|>system\n' +
    instruction +
    '<|im_end|>\n<|im_start|>user\n' +
    question +
    '<|im_end|>\n<|im_start|>assistant\n'
  return input
}
export const hash = (input) => createHash('sha256').update(input).digest('hex')
export function collect(format, task) {
  const bin = resolve(process.env.LLAMA_COMPLETION)
  const input = chat(format, task)
  const raw = execFileSync(
    bin,
    [
      '-m',
      resolve(process.env.GGUF),
      '-ngl',
      '0',
      '-t',
      '4',
      '-c',
      '2048',
      '--temp',
      '0',
      '-s',
      '19',
      '-n',
      '460',
      '--no-conversation',
      '--no-display-prompt',
      '--no-warmup',
      '-p',
      input,
    ],
    {
      encoding: 'utf8',
      env: { ...process.env, LD_LIBRARY_PATH: dirname(bin) },
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 180000,
    },
  )
  const end = raw.includes(' [end of text]')
  return { format, task, promptHash: hash(input), end, answer: raw.replace(/ \[end of text\]\s*$/, '').trim() }
}
if (basename(process.argv[1] ?? '') === 'trial.mjs') {
  if (process.argv[2] === 'collect') {
    const samples = []
    for (const task of tasks)
      for (const format of formats) {
        samples.push(collect(format, task))
        console.error(format, task, samples.at(-1).answer.length)
        writeFileSync(process.argv[3], JSON.stringify(samples, null, 2) + '\n')
      }
  } else console.log(prompt(process.argv[2] ?? 'dsj', process.argv[3] ?? 'example'))
}
