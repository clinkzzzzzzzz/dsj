// Deliberately reuse the old fixture traversal and integration of motion.
// Only expression delivery and the browser handoff vary.
import { replay } from '../language/replay.mjs'

function choose(test, yes, no) {
  return test === null ? null : test ? yes() : no()
}
function call(op, a, b) {
  if (a === null || b === null) return null
  if (op === 'show') return a + ' ' + b
  if (op === 'light') return (0.16 + 1.6 * a) * b
  if (['spin', 'travel', 'bend'].includes(op)) return a * b
  throw Error('Unexpected operation')
}
function evaluate([op, ...args], read) {
  if (op === 'literal') return args[0]
  if (op === 'read') return read(...args)
  const arg = i => evaluate(args[i], read)
  if (op === 'choose') return choose(arg(0), () => arg(1), () => arg(2))
  return call(op, arg(0), arg(1))
}

export function project(work, readers) {
  if (work.requires.length !== 1 || work.requires[0] !== 'shaft-panel/1') {
    throw Error('Unsupported panel requirements')
  }
  let actual
  const programs = new Map(work.programs.map(({ path, label, code }, i) => [path, {
    get(env) {
      function read(name, field) {
        const value = env[name]
        if (label === 'TreatmentPlant.east.rightSpeed') actual.push(field ? name + '.' + field : name)
        return field ? value?.[field] ?? null : value
      }
      return readers ? readers[i](read, choose, call) : evaluate(code, read)
    },
  }]))
  const trial = replay({ model: work.model, programs }, work.entry)
  return (time, input) => {
    actual = []
    const { marks, routes } = trial.step(time, input)
    return { marks, routes, actual }
  }
}

export function pumps({ marks, routes }) {
  return Object.keys(routes).map(target => {
    const id = target.slice(0, -'/housing'.length)
    const rotor = marks[id + '/rotor']
    return { id, target, intent: routes[target], housing: marks[target], rotor,
      speed: marks[id + '/speedReadout'].text, flow: marks[id + '/meter'].text }
  })
}
