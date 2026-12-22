// Three deliberately narrow readers. Locations refer to the original buffer, never a reprint.
import { parseTree, getNodeValue, printParseErrorCode } from 'jsonc-parser'
import { parseDocument, isMap, isSeq, isScalar } from 'yaml'

export function read(format, text) {
  const locations = new Map()
  function fail(offset, message) {
    const lines = text.slice(0, offset).split('\n')
    throw Error(format + ':' + lines.length + ':' + (lines.at(-1).length + 1) + ' ' + message)
  }
  function locate(path) {
    while (!locations.has(path) && path) path = path.split('.').slice(0, -1).join('.')
    return locations.get(path) ?? { start: 0, end: 0 }
  }
  const model =
    format === 'dsj'
      ? blocks(text, locations, fail)
      : format === 'jsonc'
        ? records(text, locations, fail)
        : wiring(text, locations, fail)
  return {
    format,
    text,
    model,
    locations,
    locate,
    fail,
    error(path, message) {
      fail(locate(path).start, path + ' · ' + message)
    },
  }
}

function records(text, locations, fail) {
  const errors = []
  const root = parseTree(text, errors)
  if (errors.length) fail(errors[0].offset, printParseErrorCode(errors[0].error))
  function walk(node, path, key = node) {
    locations.set(path, { start: node.offset, end: node.offset + node.length, key: key.offset + 1 })
    if (node.type === 'object') {
      const seen = new Set()
      for (const {
        children: [k, v],
      } of node.children) {
        if (seen.has(k.value)) fail(k.offset, 'Duplicate ' + k.value)
        seen.add(k.value)
        walk(v, path ? path + '.' + k.value : k.value, k)
      }
    } else if (node.type === 'array') node.children.forEach((n, i) => walk(n, path + '.' + i))
  }
  walk(root, '')
  return structuredClone(getNodeValue(root))
}

function wiring(text, locations, fail) {
  const doc = parseDocument(text)
  if (doc.errors.length) fail(doc.errors[0].pos[0], doc.errors[0].message.split('\n')[0])
  function walk(node, path, key = node) {
    if (!node || node.anchor || node.tag || !(isMap(node) || isSeq(node) || isScalar(node)))
      fail(node?.range[0] ?? 0, 'Expected explicit YAML content')
    locations.set(path, {
      start: node.range[0],
      end: node.range[1],
      key: key.range[0] + Number(key.type === 'QUOTE_DOUBLE'),
    })
    if (isMap(node))
      for (const { key: k, value } of node.items) {
        if (!isScalar(k) || typeof k.value !== 'string') fail(k.range[0], 'Expected a field name')
        walk(value, path ? path + '.' + k.value : k.value, k)
      }
    if (isSeq(node)) node.items.forEach((n, i) => walk(n, path + '.' + i))
  }
  walk(doc.contents, '')
  const model = doc.toJS()
  for (const [name, def] of Object.entries(model.definitions ?? {})) {
    const root = 'definitions.' + name + '.'
    for (const [table, group] of [
      ['wires', 'bind'],
      ['routes', 'on'],
    ]) {
      for (const [target, expr] of Object.entries(def[table] ?? {})) {
        const [id, field, extra] = target.split('.')
        const i = def.objects?.findIndex((n) => n.id === id)
        const span = locations.get(root + table + '.' + target)
        if (!(i >= 0) || !field || extra || field === '__proto__') fail(span.key, 'Bad target ' + target)
        const obj = def.objects[i]
        obj[group] ??= {}
        if (Object.hasOwn(obj[group], field)) fail(span.key, 'Duplicate writer ' + target)
        obj[group][field] = expr
        locations.set(root + 'objects.' + i + '.' + group + '.' + field, {
          ...span,
          key: span.key + id.length + 1,
        })
      }
      delete def[table]
    }
  }
  return model
}

// This notation experiment uses one declaration per line and explicit closers.
function blocks(text, locations, fail) {
  const model = { records: {}, definitions: {} }
  let def,
    obj,
    root,
    path,
    record,
    offset = 0
  for (const raw of text.split('\n')) {
    const line = raw.trim(),
      start = offset + raw.indexOf(line)
    offset += raw.length + 1
    if (!line || line.startsWith('//')) continue
    const end = start + line.length
    function assign(parent, key, value, target, token) {
      if (Object.hasOwn(parent, key) || key === '__proto__') fail(start, 'Duplicate or reserved ' + key)
      parent[key] = value
      locations.set(target, {
        start: end - token.length,
        end,
        key:
          start +
          line
            .slice(0, line.length - token.length || line.length)
            .trimEnd()
            .lastIndexOf(key),
      })
    }
    function literal(token) {
      try {
        return JSON.parse(token)
      } catch {
        fail(end - token.length, 'Expected a literal')
      }
    }
    let m
    if (line === '}') {
      if (obj) {
        locations.get(path).end = end
        obj = null
      } else if (def || record) {
        locations.get(root).end = end
        def = record = null
      } else fail(start, 'Unexpected closing brace')
    } else if (!def && !record) {
      m = /^(record|component|material|work) (\w+)\s*\{$/.exec(line)
      if (!m) fail(start, 'Expected a named definition')
      const [, kind, id] = m
      if (kind === 'record') {
        root = 'records.' + id
        assign(model.records, id, (record = {}), root, line)
      } else {
        root = 'definitions.' + id
        assign(model.definitions, id, (def = { kind, objects: [] }), root, line)
      }
    } else if (record) {
      m = /^(\w+):\s*(\w+)$/.exec(line)
      if (!m) fail(start, 'Expected a record field')
      assign(record, m[1], m[2], root + '.' + m[1], m[2])
    } else if (obj) {
      if ((m = /^on (\w+)\s*->\s*(\w+)$/.exec(line))) {
        assign((obj.on ??= {}), m[1], m[2], path + '.on.' + m[1], m[2])
      } else if ((m = /^(\w+)\s*<-\s*(.+)$/.exec(line))) {
        assign((obj.bind ??= {}), m[1], m[2], path + '.bind.' + m[1], m[2])
      } else if ((m = /^(\w+):\s*(.+)$/.exec(line))) {
        assign(obj, m[1], literal(m[2]), path + '.' + m[1], m[2])
      } else fail(start, 'Expected a property, binding or event route')
    } else if ((m = /^input (\w+):\s*(\w+)$/.exec(line))) {
      assign((def.inputs ??= {}), m[1], m[2], root + '.inputs.' + m[1], m[2])
    } else if ((m = /^anchor (\w+):\s*(.+)$/.exec(line))) {
      assign((def.anchors ??= {}), m[1], literal(m[2]), root + '.anchors.' + m[1], m[2])
    } else if ((m = /^event (\w+)$/.exec(line))) {
      def.events ??= []
      def.events.push(m[1])
    } else if ((m = /^option (\w+):\s*(\w+)\s*=\s*(.+)$/.exec(line))) {
      assign((def.options ??= {}), m[1], { type: m[2], default: literal(m[3]) }, root + '.options.' + m[1], m[3])
    } else if ((m = /^value (\w+):\s*(\w+)\s*<-\s*(.+)$/.exec(line))) {
      assign((def.values ??= {}), m[1], { type: m[2], expr: m[3] }, root + '.values.' + m[1] + '.expr', m[3])
    } else if ((m = /^(\w+) (\w+)\s*\{$/.exec(line))) {
      path = root + '.objects.' + def.objects.length
      obj = { type: m[1], id: m[2] }
      def.objects.push(obj)
      locations.set(path, { start, end })
      locations.set(path + '.type', { start, end: start + m[1].length })
      const idStart = start + line.indexOf(m[2], m[1].length)
      locations.set(path + '.id', { start: idStart, end: idStart + m[2].length })
    } else fail(start, 'Expected an interface or object declaration')
  }
  if (def || record) fail(text.length, 'Unclosed definition')
  return model
}

// For embedded JSON strings a decoded offset is not a file offset.
export function position(doc, path, decodedOffset) {
  const { start, end } = doc.locate(path)
  if (doc.format === 'dsj' || doc.text[start] !== '"') return start + decodedOffset
  let i = start + 1
  for (let n = 0; n < decodedOffset && i < end - 1; n++) {
    i += doc.text[i] !== '\\' ? 1 : doc.text[i + 1] === 'u' ? 6 : 2
  }
  return i
}
