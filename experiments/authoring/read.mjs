// Two readers for these fixtures only. Compare a slice of the meaning, never regenerate from it.
import assert from 'node:assert/strict'
import { parseTree, getNodeValue, printParseErrorCode } from 'jsonc-parser'
import { SaxesParser } from 'saxes'

export function record(text, file) {
  const issues = []
  const tree = parseTree(text, issues)
  function fail(pos, message) {
    const lines = text.slice(0, pos).split('\n')
    throw Error([file, lines.length, lines.at(-1).length + 1, message].join(':'))
  }
  if (issues.length) fail(issues[0].offset, printParseErrorCode(issues[0].error))
  function check(node) {
    if (node.type === 'object') {
      const keys = new Set()
      for (const prop of node.children) {
        const key = prop.children[0].value
        if (keys.has(key)) fail(prop.offset, 'Duplicate key ' + key)
        keys.add(key)
      }
    }
    node.children?.forEach(check)
  }
  check(tree)
  return { tree, value: structuredClone(getNodeValue(tree)) }
}

export function drawing(text) {
  const xml = new SaxesParser({ xmlns: true })
  const stack = [],
    nodes = [],
    ids = new Map()
  xml.on('doctype', () => {
    throw Error('No DTD in this fixture')
  })
  xml.on('opentag', (tag) => {
    const attrs = Object.fromEntries(Object.values(tag.attributes).map((a) => [a.name, a.value]))
    const node = {
      tag: tag.name,
      attrs,
      start: text.lastIndexOf('<', xml.position - 1),
      headEnd: xml.position,
      children: [],
      text: '',
    }
    stack.at(-1)?.children.push(node)
    stack.push(node)
    nodes.push(node)
    if (attrs.id) {
      if (ids.has(attrs.id)) throw Error('sheet.svg:' + xml.line + ': Duplicate id ' + attrs.id)
      ids.set(attrs.id, node)
    }
  })
  xml.on('text', (value) => {
    if (stack.length) stack.at(-1).text += value
  })
  xml.on('closetag', () => {
    stack.pop().end = xml.position
  })
  xml.write(text).close()
  function get(id) {
    if (!ids.has(id)) throw Error('sheet.svg: unresolved #' + id)
    return ids.get(id)
  }
  for (const { attrs } of nodes) {
    if (attrs.href) get(attrs.href.slice(1))
    for (const value of [attrs.stroke, attrs['clip-path']]) {
      if (value?.startsWith('url(#')) get(value.slice(5, -1))
    }
  }
  return { nodes, get }
}

const fields = (spec) => Object.fromEntries(spec.split(' ').map((pair) => pair.split(':')))
const numbers = (s) => s.split(' ').map(Number)
const select = (names, read) => Object.fromEntries(names.map((name) => [name, read(name)]))

// Keep the two source models distinct. SVG has document-wide fragment IDs, inline
// annotations and an explicit path start. The records have definition-local names.
export function fromDrawing({ nodes, get }) {
  const at = (id) => get(id).attrs
  assert.equal(at('liquid').display, 'none', 'Static preview must hide unknown liquid')
  const defs = nodes.filter((n) => n.attrs['d:inputs'])
  const parts = {}
  for (const { attrs, children } of defs) {
    const uses = children
      .filter((n) => n.tag === 'use')
      .map(({ attrs: a }) => {
        const use = a.href.slice(1)
        const names = Object.keys(fields(at(use)['d:inputs']))
        // Inkscape used a translation for the external edit. Support just that case.
        const translated = a.transform?.match(/^translate\((-?[0-9.]+)\)$/)
        if (a.transform && !translated) throw Error('Unsupported transform on ' + a.id)
        return {
          id: a.id,
          use,
          x: +a.x + Number(translated?.[1] ?? 0),
          y: +a.y,
          bind: select(names, (key) => a['d:' + key]),
          ink: a.color ?? a['d:rotorInk'],
          inspect: a['d:inspect'],
          gain: a['d:gain'] && +a['d:gain'],
        }
      })
    parts[attrs.id] = { inputs: fields(attrs['d:inputs']), uses }
  }
  const pipes = nodes
    .filter((n) => n.attrs['d:from'])
    .map(({ attrs: a }) => ({
      id: a.id,
      from: a['d:from'],
      path: a.d,
      material: a.stroke.slice(5, -1),
      bind: { flow: a['d:flow'], pressure: a['d:pressure'] },
    }))
  const mat = at('stream'),
    view = at('cutaway')
  const samples = nodes.filter((n) => n.tag === 'd:sample')
  return {
    train: fields(nodes.find((n) => n.tag === 'd:type').attrs.fields),
    parts,
    pipes,
    header: at('header').d,
    activate: at('housing')['d:activate'],
    housing: +at('housing')['stroke-width'],
    out: numbers(at('Pump')['d:out']),
    pivot: numbers(at('rotor')['d:pivot']),
    spin: at('rotor')['d:integrate'],
    spinUnit: at('rotor')['d:unit'],
    spinLoss: at('rotor')['d:missing'],
    preview: samples.map(({ attrs }) => select(Object.keys(attrs), (k) => JSON.parse(attrs[k]))),
    text: Object.fromEntries(
      nodes.filter((n) => n.attrs['d:text']).map((n) => [n.attrs.id, [n.attrs['d:text'], n.text]]),
    ),
    capacity: +at('Tank')['d:capacity'],
    vessel: at('vessel').d,
    fraction: at('Tank')['d:fraction'],
    fill: { value: at('liquid')['d:bottomFraction'], missing: at('liquid')['d:missing'] },
    clip: get(at('liquid')['clip-path'].slice(5, -1)).children[0].attrs.href.slice(1),
    material: {
      effect: mat['d:effect'],
      requires: mat['d:requires'],
      fallback: mat['d:fallback'],
      tint: at('tint')['stop-color'],
      gain: +mat['d:gain'],
      rate: mat['d:rate'],
      pressureLoss: mat['d:pressureLoss'],
      spacing: mat['d:spacing'] && +mat['d:spacing'],
    },
    view: {
      label: get('cutaway').children.find((n) => n.tag === 'text').text,
      view: view['d:view'],
      model: view['d:model'],
      requires: view['d:requires'].split(' '),
      bind: select(['shaft', 'current', 'light'], (k) => view['d:' + k]),
      keep: view['d:keep'].split(' '),
    },
  }
}

export function fromRecords(files) {
  const defs = Object.values(files)
  const index = new Map(defs.map((d) => [d.id, d]))
  assert.equal(index.size, defs.length, 'Duplicate definition')
  const item = (def, id) => index.get(def).draw.find((n) => n.id === id)
  const parts = {},
    text = {}
  for (const { id, inputs, draw, rules } of defs) {
    assert.equal(new Set(draw.map((n) => n.id)).size, draw.length, 'Duplicate item in ' + id)
    const uses = draw
      .filter((n) => n.use)
      .map((n) => ({
        id: n.id,
        use: n.use,
        x: n.x,
        y: n.y,
        bind: n.bind,
        ink: n.set?.rotorInk,
        inspect: n.on?.inspect,
        gain: n.set?.gain,
      }))
    parts[id] = { inputs, uses }
    for (const [key, rule] of Object.entries(rules ?? {})) {
      const [name, property] = key.split('.')
      assert.ok(item(id, name), id + ' has no target for ' + key)
      if (property === 'text') text[name] = [rule.value, rule.missing]
    }
  }
  const out = index.get('Pump').anchors.out
  const station = index.get('Station')
  const pipes = station.draw
    .filter((n) => n.from)
    .map((n) => {
      const [owner, port] = n.from.split('.')
      const pump = item('Station', owner)
      assert.ok(pump?.use === 'Pump' && port === 'out', 'Unknown endpoint ' + n.from)
      const path = 'M' + (pump.x + out[0]) + ' ' + (pump.y + out[1]) + ' ' + n.route
      return { id: n.id, from: n.from, path, material: n.material, bind: n.bind }
    })
  const rotor = index.get('Rotor') ?? index.get('Pump')
  const tank = index.get('Tank'),
    section = item('Section', 'cutaway')
  return {
    train: index.get('Review').types.Train,
    parts,
    pipes,
    header: item('Station', 'header').path,
    activate: index.get('Pump').on['housing.activate'],
    housing: item('Pump', 'housing').width,
    out,
    pivot: item(rotor.id, 'rotor').pivot,
    spin: rotor.rules['rotor.angle'].integrate,
    spinUnit: rotor.rules['rotor.angle'].unit,
    spinLoss: rotor.rules['rotor.angle'].missing,
    preview: index.get('Pump').preview,
    text,
    capacity: tank.settings.capacity.default,
    vessel: item('Tank', 'vessel').path,
    fraction: tank.let.fraction,
    fill: tank.rules['liquid.bottomFraction'],
    clip: item('Tank', 'liquid').clip,
    material: { spacing: undefined, ...station.materials.stream },
    view: {
      label: section.fallback.label,
      view: section.view,
      model: section.model,
      requires: section.requires,
      bind: section.bind,
      keep: section.fallback.keep,
    },
  }
}
