// Disposable editing operations over these three files. Compute all offsets on one revision.

export function apply(text, patches) {
  let end = text.length
  for (const p of [...patches].sort((a, b) => b.start - a.start)) {
    if (p.end > end || p.start < 0 || p.start > p.end || text.slice(p.start, p.end) !== p.old)
      throw Error('Stale or overlapping patch')
    text = text.slice(0, p.start) + p.value + text.slice(p.end)
    end = p.start
  }
  return text
}

function patch(plan, start, end, value) {
  return { start, end, old: plan.text.slice(start, end), value }
}

export function replace(plan, path, value) {
  const { start, end } = plan.locations.get(path)
  return patch(plan, start, end, value)
}

export function keyFor(plan, owner, id) {
  const i = plan.model.definitions[owner].objects.findIndex((o) => o.id === id)
  if (i < 0) throw Error('No ' + owner + '.' + id)
  return 'definitions.' + owner + '.objects.' + i
}

export function rebind(plan, owner, id, field, expression) {
  const path = keyFor(plan, owner, id) + '.bind.' + field
  const { start, end } = plan.locations.get(path)
  const quoted = plan.format !== 'dsj' && plan.text[start] === '"'
  return patch(plan, start, end, quoted ? JSON.stringify(expression) : expression)
}

// Public port declaration, resolved expression reads in its lexical scope, and every caller.
export function rename(plan, owner, old, next) {
  const root = 'definitions.' + owner + '.'
  const edits = []
  function key(path) {
    const i = plan.locations.get(path).key
    if (plan.text.slice(i, i + old.length) !== old) throw Error('Noncanonical key at ' + path)
    edits.push(patch(plan, i, i + old.length, next))
  }
  key(root + 'inputs.' + old)
  for (const [path, program] of plan.programs) {
    if (!path.startsWith(root)) continue
    for (const ref of program.refs) if (ref.name === old) edits.push(patch(plan, ref.start, ref.end, next))
  }
  for (const [name, definition] of Object.entries(plan.model.definitions)) {
    for (const obj of definition.objects)
      if (obj.type === owner) {
        const path = keyFor(plan, name, obj.id)
        key(path + (Object.hasOwn(obj, old) ? '.' : '.bind.') + old)
      }
  }
  return edits
}

export function appendDefinition(plan, name, kind, inputs, objects, body, events = []) {
  const { text, format } = plan
  const indent = (s, n) =>
    s
      .split('\n')
      .map((line) => ' '.repeat(n) + line)
      .join('\n')
  if (format === 'dsj')
    return (
      text +
      '\n' +
      kind +
      ' ' +
      name +
      ' {\n' +
      Object.entries(inputs)
        .map(([key, t]) => '  input ' + key + ': ' + t + '\n')
        .join('') +
      events.map((e) => '  event ' + e + '\n').join('') +
      body +
      '\n}\n'
    )
  if (format === 'jsonc') {
    const { end } = plan.locate('definitions')
    const def = JSON.stringify({ kind, inputs, ...(events.length ? { events } : {}), objects }, null, 2)
    const i = text.slice(0, end - 1).trimEnd().length
    return text.slice(0, i) + ',\n    "' + name + '": ' + indent(def, 4).trimStart() + text.slice(i)
  }
  const lines = ['  ' + name + ':', '    kind: ' + kind, '    inputs: ' + JSON.stringify(inputs)]
  if (events.length) lines.push('    events: ' + JSON.stringify(events))
  lines.push('    objects:')
  const wires = [],
    routes = []
  for (const { bind, on, ...rest } of objects) {
    lines.push('      - ' + JSON.stringify(rest))
    for (const [k, v] of Object.entries(bind)) wires.push('      ' + rest.id + '.' + k + ': ' + v)
    for (const [k, v] of Object.entries(on ?? {})) routes.push('      ' + rest.id + '.' + k + ': ' + v)
  }
  if (wires.length) lines.push('    wires:', ...wires)
  if (routes.length) lines.push('    routes:', ...routes)
  return text + '\n' + lines.join('\n') + '\n'
}

// A new work built using Station's public interface. No copied pump geometry.
export function region(plan, count = 24) {
  const channels = { north: 'Train', middle: 'Train', south: 'Train' }
  const stations = Array.from({ length: count }, (_, i) => ({
    id: 'station' + i,
    type: 'Station',
    at: [420 * (i % 6), 380 * Math.floor(i / 6)],
    bind: { a: 'north', b: 'middle', c: 'south' },
    on: { inspect: 'inspect' },
  }))
  const source = stations
    .map((s) =>
      [
        '  Station ' + s.id + ' {',
        '    at: ' + JSON.stringify(s.at),
        '    a <- north',
        '    b <- middle',
        '    c <- south',
        '    on inspect -> inspect',
        '  }',
      ].join('\n'),
    )
    .join('\n')
  return appendDefinition(plan, 'Region', 'work', channels, stations, source, ['inspect'])
}

// Extract the actual rotor with its paint and motion. Capture analysis is manual.
export function extract(plan) {
  const path = keyFor(plan, 'Pump', 'rotor')
  const wheel = plan.model.definitions.Pump.objects.find((n) => n.id === 'rotor')
  const motor = { type: 'Rotor', id: 'blade', at: [0, 0], bind: { speed: 'speed', ink: 'ink' } }
  const { start, end } = plan.locate(path)
  const body = '  ' + plan.text.slice(start, end)
  const text = appendDefinition(plan, 'Rotor', 'component', { speed: 'rpm', ink: 'color' }, [wheel], body)
  const edits = []
  if (plan.format === 'yaml') {
    const { bind, ...link } = motor
    edits.push(replace(plan, path, JSON.stringify(link)))
    for (const [prev, next] of [
      ['fill', 'ink'],
      ['rate', 'speed'],
    ]) {
      const loc = plan.locate(path + '.bind.' + prev)
      edits.push(patch(plan, loc.key - 'rotor.'.length, loc.end, 'blade.' + next + ': ' + bind[next]))
    }
  } else {
    edits.push(
      replace(
        plan,
        path,
        plan.format === 'jsonc'
          ? JSON.stringify(motor)
          : 'Rotor blade {\n    at: [0, 0]\n    speed <- speed\n    ink <- ink\n  }',
      ),
    )
  }
  return apply(text, edits)
}
