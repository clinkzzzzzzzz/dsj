// Controlled, independent edits to the checked-in samples. Literal anchors deliberately
// fail if their context changes. Only the move below tries to rebase across revisions.
import assert from 'node:assert/strict'
import { findNodeAtLocation, visit } from 'jsonc-parser'
import { drawing, record } from './read.mjs'

function swap(text, before, after) {
  const offset = text.indexOf(before)
  assert.ok(offset >= 0 && offset === text.lastIndexOf(before), 'Expected one ' + before)
  return text.slice(0, offset) + after + text.slice(offset + before.length)
}
function tag(s, id, fn) {
  const { start, end } = drawing(s.sheet).get(id)
  s.sheet = s.sheet.slice(0, start) + fn(s.sheet.slice(start, end)) + s.sheet.slice(end)
}
function both(s, file, id, a, b, x = a, y = b) {
  s[file] = swap(s[file], a, b)
  tag(s, id, (text) => swap(text, x, y))
}

export function move(s, expected = 73, next = 93) {
  const { tree, value } = record(s.station, 'station.jsonc')
  const index = value.draw.findIndex((n) => n.id === 'p1')
  const x = findNodeAtLocation(tree, ['draw', index, 'x'])
  if (x?.value !== expected) throw Error('Conflict at Station/p1.x')
  s.station = s.station.slice(0, x.offset) + next + s.station.slice(x.offset + x.length)
  tag(s, 'p1', (t) => swap(t, 'x="' + expected + '"', 'x="' + next + '"'))
  assert.equal(value.draw[index].use, 'Pump')
  const dx = record(s.pump, 'pump.jsonc').value.anchors.out[0]
  tag(s, 'line1', (t) => swap(t, 'M' + (expected + dx) + ' ', 'M' + (next + dx) + ' '))
}

function fourth(s) {
  both(s, 'station', 'Station', '"c": "Train"', '"c": "Train", "d": "Train"', 'c:Train', 'c:Train d:Train')
  both(
    s,
    'review',
    'Review',
    '"south": "Train"',
    '"south": "Train", "spare": "Train"',
    'south:Train',
    'south:Train spare:Train',
  )
  both(
    s,
    'review',
    'transfer',
    '"c": "south"',
    '"c": "south", "d": "spare"',
    'd:c="south"',
    'd:c="south" d:d="spare"',
  )
  both(s, 'station', 'header', 'V300', 'V410')
  s.sheet = swap(s.sheet, '800 488', '800 560')
  const copy = (t) =>
    t
      .replace(/(line|p|v)3/g, (_, id) => id + '4')
      .replaceAll('c.', 'd.')
      .replaceAll('248', '358')
      .replaceAll('280', '390')
      .replaceAll('300', '410')
  for (const id of ['line3', 'p3', 'v3']) {
    const { tree, value } = record(s.station, 'station.jsonc')
    const node = findNodeAtLocation(tree, ['draw', value.draw.findIndex((n) => n.id === id)])
    const part = s.station.slice(node.offset, node.offset + node.length)
    s.station = swap(s.station, part, part + ',\n    ' + copy(part))
    tag(s, id, (t) => t + '\n' + (id === 'line3' ? '        ' : '      ') + copy(t))
  }
}

// Rename only keys and the two known formula positions. Never scan arbitrary scripts,
// metadata, labels or comments as if they were identifiers.
function rename(s) {
  for (const file of ['pump', 'station']) {
    const edits = []
    function name(value, offset, length, line, col, path) {
      const [root, item, field] = path()
      const port = file === 'pump' ? ['inputs', 'preview'].includes(root) : root === 'draw' && field === 'bind'
      const formula = root === 'rules' && ['rotor.angle', 'speedReadout.text'].includes(item)
      if (!port && !formula) return
      if (value === 'speed' || value === 'speed * 0.1' || value === "format(speed, '0 rpm')") {
        edits.push([offset, length, JSON.stringify(value.replace('speed', 'shaftSpeed'))])
      }
    }
    visit(s[file], { onObjectProperty: name, onLiteralValue: name })
    for (const [i, n, value] of edits.reverse()) s[file] = s[file].slice(0, i) + value + s[file].slice(i + n)
  }
  for (const n of drawing(s.sheet).nodes.reverse()) {
    if (n.tag !== 'd:sample' && !['Pump', 'rotor', 'speedReadout', 'p1', 'p2', 'p3'].includes(n.attrs.id)) continue
    const head = s.sheet.slice(n.start, n.headEnd).replace(/\bspeed\b/g, 'shaftSpeed')
    s.sheet = s.sheet.slice(0, n.start) + head + s.sheet.slice(n.headEnd)
  }
}

function extract(s) {
  const original = s.pump
  const { tree } = record(original, 'pump.jsonc')
  function source(path) {
    const n = findNodeAtLocation(tree, path)
    return original.slice(n.offset, n.offset + n.length)
  }
  const rotor = source(['draw', 1])
  const fill = source(['rules', 'rotor.fill'])
  const angle = source(['rules', 'rotor.angle'])
  const setting = source(['settings', 'rotorInk'])
  s.rotor = [
    '{',
    '  "id": "Rotor",',
    '  "inputs": { "speed": "rpm" },',
    '  "settings": { "rotorInk": ' + setting + ' },',
    '  "draw": [',
    '    ' + rotor,
    '  ],',
    '  "rules": {',
    '    "rotor.fill": ' + fill + ',',
    '    "rotor.angle": ' + angle,
    '  }',
    '}',
    '',
  ].join('\n')
  s.pump = swap(
    s.pump,
    rotor,
    '{ "id": "blade", "use": "Rotor", "x": 0, "y": 0, ' +
      '"bind": { "speed": "speed" }, "set": { "rotorInk": "rotorInk" } }',
  )
  for (const key of ['rotor.fill', 'rotor.angle']) {
    s.pump = swap(s.pump, '    "' + key + '": ' + source(['rules', key]) + ',\n', '')
  }
  let body
  tag(s, 'rotor', (t) => {
    body = t
    return '<use id="blade" href="#Rotor" x="0" y="0" d:speed="speed" d:rotorInk="rotorInk"/>'
  })
  s.sheet = swap(
    s.sheet,
    '    <g id="Pump"',
    [
      '    <g id="Rotor" d:inputs="speed:rpm" d:rotorInk="color">',
      '      ' + body,
      '    </g>',
      '',
      '    <g id="Pump"',
    ].join('\n'),
  )
}

function reuse(s) {
  both(
    s,
    'review',
    'Review',
    '"limit": "m³"',
    '"limit": "m³", "westA": "Train", "westB": "Train", "westC": "Train"',
    'limit:m³',
    'limit:m³ westA:Train westB:Train westC:Train',
  )
  both(
    s,
    'review',
    'Review',
    '  "draw": [',
    [
      '  "draw": [',
      '    { "id": "west", "use": "Station", "x": 820, "y": 60, "on": { "inspect": "inspect" },',
      '      "bind": { "a": "westA", "b": "westB", "c": "westC" } },',
    ].join('\n'),
    '    <use id="transfer"',
    [
      '    <use id="west" href="#Station" x="820" y="60" d:inspect="inspect"',
      '         d:a="westA" d:b="westB" d:c="westC"/>',
      '    <use id="transfer"',
    ].join('\n'),
  )
  s.sheet = swap(s.sheet, '800 488', '1260 488')
}

// Generate a new entry from a small point list, keeping the supplied library.
function generate(s) {
  const { types } = record(s.review, 'review.jsonc').value
  const inputs = {},
    draw = [],
    uses = []
  for (const [i, name] of ['feed', 'boost', 'wash', 'return'].entries()) {
    inputs[name] = 'Train'
    const x = 52 + i * 190
    const bind = { speed: name + '.rpm', flow: name + '.flow', running: name + '.run', fault: name + '.trip' }
    draw.push({ id: name + 'Pump', use: 'Pump', x, y: 90, on: { inspect: 'inspect' }, bind })
    const attrs = Object.entries(bind)
      .map(([k, v]) => 'd:' + k + '="' + v + '"')
      .join(' ')
    uses.push(
      '    <use id="' + name + 'Pump" href="#Pump" x="' + x + '" y="90" d:inspect="inspect" ' + attrs + '/>',
    )
  }
  s.review = JSON.stringify({ id: 'Review', types, inputs, events: ['inspect'], draw }, null, 2) + '\n'
  const ports = Object.keys(inputs)
    .map((k) => k + ':Train')
    .join(' ')
  tag(s, 'Review', () =>
    ['<g id="Review" color="#137856" d:inputs="' + ports + '" d:events="inspect">', ...uses, '  </g>'].join('\n'),
  )
}

export const tasks = {
  fourth,
  rebind: (s) => both(s, 'station', 'p2', '"speed": "b.rpm"', '"speed": "c.rpm"', 'b.rpm', 'c.rpm'),
  resource: (s) => both(s, 'station', 'stream', 'lab.current@1', 'lab.soft@1'),
  ink: (s) =>
    both(
      s,
      'station',
      'p2',
      '"id": "p2"',
      '"id": "p2", "set": { "rotorInk": "#ae521f" }',
      'id="p2"',
      'id="p2" color="#ae521f"',
    ),
  housing: (s) => both(s, 'pump', 'housing', '"width": 2', '"width": 3', 'stroke-width="2"', 'stroke-width="3"'),
  move,
  bend: (s) => both(s, 'station', 'line1', 'C184 60 189 80', 'C170 40 204 80'),
  rename,
  parameter: (s) =>
    both(
      s,
      'station',
      'stream',
      '"gain": 1',
      '"gain": 1, "spacing": 28',
      'd:gain="1"',
      'd:gain="1" d:spacing="28"',
    ),
  extract,
  reuse,
  generate,
}
