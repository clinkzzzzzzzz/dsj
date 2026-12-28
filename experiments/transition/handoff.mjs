// Disposable delivery comparison for the existing twin-station fixture only.
// Neither the old checker nor this projector is a validator for imported works.
import { readFileSync } from 'node:fs'
import { parseExpressionAt } from 'acorn'
import { read } from '../language/read.mjs'
import { check } from '../language/check.mjs'
import { apply, keyFor, rebind, replace } from '../language/edits.mjs'

const source = file => readFileSync(new URL(file, import.meta.url), 'utf8')
export const original = source('../language/water.dsj') + '\n' +
  source('../composition/twins.dsj').replace('work TreatmentPlant {',
    'work TreatmentPlant {\n  input useBackup: bool')
export const open = text => check(read('dsj', text))
export const entry = 'TreatmentPlant'
export const east = entry + '/east/right/pump'
export const west = entry + '/west/right/pump'

// An external author's conditional, followed by a position edit on the same use.
export const rewired = apply(original, [rebind(open(original), entry, 'east', 'rightSpeed',
  'choose(useBackup, south.rpm, middle.rpm)')])
export function move(text, x) {
  const checked = open(text)
  const patch = replace(checked, keyFor(checked, entry, 'east') + '.at', JSON.stringify([x, 20]))
  const edited = apply(text, [patch])
  open(edited)
  return { edited, undo: { ...patch, end: patch.start + patch.value.length, old: patch.value, value: patch.old } }
}
export const revised = move(rewired, 44).edited

function lower(node, scope) {
  switch (node.type) {
    case 'Identifier': return ['read', node.name]
    case 'Literal': return ['literal', node.value]
    case 'MemberExpression': return ['read', node.object.name, node.property.name]
    case 'CallExpression': {
      const name = node.callee.name
      const args = node.arguments.map(arg => lower(arg, scope))
      if (name === 'show') {
        const unit = { rpm: 'rpm', m3h: 'm³/h' }[scope[node.arguments[0].name]]
        if (unit) return ['show', ...args, ['literal', unit]]
      } else if (['choose', 'spin', 'bend', 'travel', 'light'].includes(name)) {
        return [name, ...args]
      }
    }
  }
  throw Error('Outside the twin fixture')
}

export function prepare(text) {
  const plan = open(text)
  const all = plan.model.definitions
  const definitions = {}
  function include(name) {
    if (!Object.hasOwn(all, name) || Object.hasOwn(definitions, name)) return
    definitions[name] = all[name]
    for (const object of all[name].objects) include(object.type)
  }
  include(entry)
  const programs = []
  for (const [path, { label }] of plan.programs) {
    const def = definitions[path.split('.')[1]]
    if (!def) continue
    const expr = path.split('.').reduce((v, key) => v[key], plan.model)
    const code = lower(parseExpressionAt(expr, 0, { ecmaVersion: 2022 }), def.inputs)
    programs.push({ path, label, span: plan.locate(path), code })
  }
  // The harness explicitly requests a reduced inspection panel, not a plant renderer.
  return { entry, requires: ['shaft-panel/1'], model: { definitions }, programs }
}

// Emit expressions from the same checked subset for the trusted static route.
// Never import code from a user-selected file in the browser trial.
function emit([op, ...args]) {
  if (op === 'read') return 'read(' + args.map(a => JSON.stringify(a)).join(',') + ')'
  if (op === 'literal') return JSON.stringify(args[0])
  const [a, b, c] = args.map(emit)
  if (op === 'choose') return 'choose(' + a + ',()=>' + b + ',()=>' + c + ')'
  return 'call(' + JSON.stringify(op) + ',' + a + ',' + b + ')'
}

export function generate(work) {
  const lines = work.programs.map(({ code }) => '(read,choose,call)=>' + emit(code))
  const data = { ...work, programs: work.programs.map(({ code, ...record }) => record) }
  return 'export const work = ' + JSON.stringify(data) + '\nexport const readers = [\n' + lines.join(',\n') + '\n]\n'
}
