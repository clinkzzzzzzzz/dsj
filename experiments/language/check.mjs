// Fixture-scale checks, including every expression. The parser supplies positions only.
// Source never becomes JavaScript. Only the cases below can produce a value.
import { parseExpressionAt } from 'acorn'
import { readFileSync } from 'node:fs'
import { position } from './read.mjs'

export const catalog = JSON.parse(readFileSync(new URL('catalog.json', import.meta.url)))
const units = { rpm: 'rpm', MPa: 'MPa', m3: 'm³', m3h: 'm³/h', number: '' }
const quantity = (type) => Object.hasOwn(units, type)
const signatures = {
  spin: ['degPerSec', ['rpm', 'number'], (s, k) => s * k],
  travel: ['pxPerSec', ['m3h', 'number'], (q, k) => q * k],
  light: ['number', ['MPa', 'number'], (p, k) => (0.16 + 1.6 * p) * k],
  bend: ['number', ['MPa', 'number'], (p, k) => p * k],
  clamp: ['number', ['number', 'number', 'number'], (n, a, b) => Math.min(b, Math.max(a, n))],
}

function expression(doc, path, source, expected, scope, label) {
  const refs = []
  function fail(offset, msg) {
    doc.fail(position(doc, path, offset), label + ' · ' + msg)
  }
  if (typeof source !== 'string') doc.error(path, 'Expected expression text')
  let tree
  try {
    tree = parseExpressionAt(source, 0, { ecmaVersion: 2022 })
  } catch (e) {
    fail(e.pos, 'Invalid expression')
  }
  if (source.slice(tree.end).trim()) fail(tree.end, 'Unexpected trailing expression')
  function requireType(node, got, want) {
    if (got !== want) fail(node.start, 'Expected ' + want + ', got ' + got)
  }
  function compile(n) {
    const bad = (msg) => fail(n.start, msg)
    const op = (type, get) => ({ type, get })
    if (n.type === 'Literal' && ['string', 'boolean', 'number'].includes(typeof n.value)) {
      if (typeof n.value === 'number' && !Number.isFinite(n.value)) bad('Nonfinite number')
      return op({ string: 'string', boolean: 'bool', number: 'number' }[typeof n.value], () => n.value)
    }
    if (n.type === 'Identifier') {
      if (!Object.hasOwn(scope, n.name)) bad('Unresolved ' + n.name)
      refs.push({ name: n.name, start: position(doc, path, n.start), end: position(doc, path, n.end) })
      return op(scope[n.name], (env) => env[n.name])
    }
    if (n.type === 'MemberExpression' && !n.computed && n.object.type === 'Identifier') {
      const record = compile(n.object),
        key = n.property.name
      const fields = doc.model.records[record.type]
      if (!fields || !Object.hasOwn(fields, key))
        fail(n.property.start, 'Unknown member ' + key + ' of ' + record.type)
      return op(fields[key], (env) => record.get(env)?.[key] ?? null)
    }
    if (n.type === 'BinaryExpression') {
      const a = compile(n.left),
        b = compile(n.right),
        sign = n.operator
      if (!quantity(a.type) || !quantity(b.type)) bad('Expected quantities')
      if (sign === '>=' || sign === '/') requireType(n.right, b.type, a.type)
      else if (sign === '*') requireType(n.right, b.type, 'number')
      else bad('Operator outside the trial')
      return op(sign === '>=' ? 'bool' : sign === '/' ? 'number' : a.type, (env) => {
        const x = a.get(env),
          y = b.get(env)
        if (x === null || y === null) return null
        if (sign === '>=') return x >= y
        if (sign === '/') return y === 0 ? null : x / y
        return x * y
      })
    }
    if (n.type !== 'CallExpression' || n.callee.type !== 'Identifier') bad('Unsupported expression')
    const name = n.callee.name,
      args = n.arguments.map(compile)
    if (name === 'choose') {
      if (args.length !== 3) bad('choose requires three arguments')
      requireType(n.arguments[0], args[0].type, 'bool')
      requireType(n.arguments[2], args[2].type, args[1].type)
      return op(args[1].type, (env) => {
        const test = args[0].get(env)
        return test === null ? null : args[test ? 1 : 2].get(env)
      })
    }
    if (name === 'show') {
      if (args.length !== 1 || !quantity(args[0].type)) bad('show requires one measurement')
      const [arg] = args
      return op('string', (env) => {
        const value = arg.get(env)
        if (value === null) return null
        return ((arg.type === 'MPa' ? value.toFixed(2) : value) + ' ' + units[arg.type]).trim()
      })
    }
    if (!Object.hasOwn(signatures, name)) bad('Unknown helper ' + name)
    const [type, params, fn] = signatures[name]
    if (args.length !== params.length) bad('Wrong argument count for ' + name)
    args.forEach((arg, i) => requireType(n.arguments[i], arg.type, params[i]))
    return op(type, (env) => {
      const values = args.map((a) => a.get(env))
      return values.includes(null) ? null : fn(...values)
    })
  }
  const result = compile(tree)
  requireType(tree, result.type, expected)
  return { ...result, refs, label, path }
}

export function check(doc, library = catalog) {
  const {
    model: { definitions: defs, records },
    error,
  } = doc
  if (!defs || !records) error('', 'Expected records and definitions')
  const programs = new Map()
  const kinds = ['work', 'component', 'material']
  const types = new Set([...Object.keys(units), 'color', 'string', 'bool', ...Object.keys(records)])
  const point = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite)
  const literal = (v, t) =>
    t === 'point'
      ? point(v, 2)
      : t === 'box'
        ? point(v, 4)
        : quantity(t)
          ? Number.isFinite(v)
          : t === 'bool'
            ? typeof v === 'boolean'
            : t === 'color'
              ? /^#[0-9a-f]{6}$/i.test(v)
              : ['path', 'string', 'shape', 'material', 'anchor'].includes(t) && typeof v === 'string'
  function ensure(ok, path, message) {
    if (!ok) error(path, message)
  }
  for (const [name, fields] of Object.entries(records)) {
    for (const [key, type] of Object.entries(fields))
      ensure(
        types.has(type) && !Object.hasOwn(records, type),
        'records.' + name + '.' + key,
        'Unknown scalar type ' + type,
      )
  }
  const complete = new Set()
  function visit(name, parents = []) {
    const root = 'definitions.' + name
    ensure(!parents.includes(name), root, 'Recursive ' + [...parents, name].join(' / '))
    if (complete.has(name)) return
    const d = defs[name]
    ensure(
      kinds.includes(d.kind) && !Object.hasOwn(library, name),
      root,
      'Expected a distinct component, work or material',
    )
    for (const k of Object.keys(d))
      ensure(
        ['kind', 'inputs', 'options', 'values', 'anchors', 'events', 'objects'].includes(k),
        root + '.' + k,
        'Unknown declaration',
      )
    ensure(Array.isArray(d.objects), root, 'Expected objects')
    const scope = Object.create(null)
    function declare(key, type) {
      ensure(
        key !== '__proto__' && types.has(type) && !Object.hasOwn(scope, key),
        root,
        'Bad or duplicate port ' + key + ' of type ' + type,
      )
      scope[key] = type
    }
    for (const [key, t] of Object.entries(d.inputs ?? {})) declare(key, t)
    for (const [key, s] of Object.entries(d.options ?? {})) {
      declare(key, s.type)
      ensure(literal(s.default, s.type), root + '.options.' + key, 'Bad default')
    }
    for (const [key, v] of Object.entries(d.values ?? {})) {
      const path = root + '.values.' + key + '.expr'
      programs.set(path, expression(doc, path, v.expr, v.type, scope, name + '.' + key))
      declare(key, v.type)
    }
    for (const [key, v] of Object.entries(d.anchors ?? {}))
      ensure(point(v, 2), root + '.anchors.' + key, 'Expected point')
    const objects = new Map(d.objects.map((o) => [o.id, o]))
    ensure(objects.size === d.objects.length, root, 'Duplicate object')
    for (const [i, o] of d.objects.entries()) {
      const path = root + '.objects.' + i,
        label = name + '.' + o.id
      ensure(typeof o.id === 'string' && o.id.length, path, 'Missing object id')
      const local = Object.hasOwn(defs, o.type)
      ensure(local || Object.hasOwn(library, o.type), path + '.type', 'Unknown capability ' + o.type)
      if (local) visit(o.type, [...parents, name])
      const type = local ? defs[o.type] : library[o.type]
      const required = local
        ? { ...type.inputs, ...(type.kind === 'material' ? {} : { at: 'point' }) }
        : type.fields
      const fields = { ...required }
      for (const [k, opt] of Object.entries(type.options ?? {})) fields[k] = opt.type
      const dynamic = o.bind ?? {}
      if (type.fallback) ensure(o.fallback === type.fallback, path, 'Expected fallback ' + type.fallback)
      for (const k of Object.keys(required))
        ensure(Object.hasOwn(o, k) || Object.hasOwn(dynamic, k), path, label + ' needs ' + k)
      for (const [k, value] of Object.entries(o)) {
        if (['type', 'id', 'bind', 'on'].includes(k)) continue
        const p = path + '.' + k,
          t = fields[k]
        ensure(Object.hasOwn(fields, k) && literal(value, t), p, 'Unexpected field or literal ' + k)
        ensure(!Object.hasOwn(dynamic, k), p, 'Two writers for ' + label + '.' + k)
        if (t === 'shape') ensure(objects.get(value)?.type === 'Path', p, 'Unresolved clip')
        if (t === 'material') ensure(defs[objects.get(value)?.type]?.kind === 'material', p, 'Missing material')
        if (t === 'anchor') {
          const [id, port, extra] = value.split('.')
          ensure(
            !extra && Object.hasOwn(defs[objects.get(id)?.type]?.anchors ?? {}, port),
            p,
            'Missing anchor ' + value,
          )
        }
      }
      for (const [k, source] of Object.entries(dynamic)) {
        const p = path + '.bind.' + k
        ensure(Object.hasOwn(fields, k), p, label + ' has no ' + k)
        programs.set(p, expression(doc, p, source, fields[k], scope, label + '.' + k))
      }
      for (const [event, target] of Object.entries(o.on ?? {})) {
        ensure(
          type.events?.includes(event) && d.events?.includes(target),
          path + '.on.' + event,
          'Invalid event route',
        )
      }
    }
    complete.add(name)
  }
  for (const name of Object.keys(defs)) visit(name)
  return { ...doc, programs, library }
}
