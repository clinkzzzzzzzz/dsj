// Exercise the declared relationships with the prior water trace. This is a reduced proof view.
import { readings as water } from '../water/trace.mjs'

export function sample(second) {
  const at = (k) => water[k][second % 12]
  const train = (suffix) => ({
    rpm: at('shaft' + suffix),
    flow: at(suffix),
    pressure: at('pressure' + suffix),
    valveOpen: at('open' + suffix) === null ? null : Boolean(at('open' + suffix)),
    run: suffix === 'B' || (suffix === 'A' ? second !== 5 : second >= 4),
    trip: suffix === 'B' && at('alarmB'),
  })
  const north = train('A')
  if (second === 4) north.valveOpen = true
  const level = at('storage')
  return {
    north,
    middle: train('B'),
    south: train('C'),
    volume: level === null ? null : level * 1.2,
    limit: second === 9 ? null : 68,
  }
}

export function replay(plan, entry = 'Transfer') {
  const defs = plan.model.definitions,
    motion = new Map(),
    visited = new Set()
  let time = 0
  function step(now, input) {
    if (now < time) throw Error('Replay requires ordered observations')
    const marks = {},
      routes = {},
      scopes = {}
    function run(name, id, env, offset, handlers) {
      const def = defs[name],
        root = 'definitions.' + name
      function value(path) {
        visited.add(path)
        return plan.programs.get(path).get(env)
      }
      for (const [k, s] of Object.entries(def.options ?? {})) if (!Object.hasOwn(env, k)) env[k] = s.default
      for (const k of Object.keys(def.values ?? {})) env[k] = value(root + '.values.' + k + '.expr')
      scopes[id] = env
      for (const [i, obj] of def.objects.entries()) {
        const { type, id: key, bind = {}, on = {}, ...fields } = obj
        const path = id + '/' + key
        for (const k of Object.keys(bind)) fields[k] = value(root + '.objects.' + i + '.bind.' + k)
        const targets = Object.fromEntries(Object.entries(on).map(([k, v]) => [k, handlers[v]]))
        if (Object.hasOwn(defs, type)) {
          const { at = [0, 0], ...args } = fields
          run(type, path, args, [offset[0] + at[0], offset[1] + at[1]], targets)
        } else {
          if (Object.hasOwn(fields, 'rate')) {
            const prev = motion.get(path) ?? { rate: 0, phase: 0 }
            fields.phase = prev.phase + (now - time) * (prev.rate ?? 0)
            motion.set(path, { rate: fields.rate, phase: fields.phase })
          }
          marks[path] = { type, offset, ...fields }
          if (targets.activate) routes[path] = targets.activate
        }
      }
    }
    run(entry, entry, { ...input }, [0, 0], { inspect: 'inspect' })
    time = now
    return { marks, routes, scopes }
  }
  return { step, visited }
}

export function trace(plan) {
  const player = replay(plan)
  const frames = []
  for (let i = 0; i < 48; i++) frames.push(player.step(i / 4, sample(Math.floor(i / 4))))
  return { frames, coverage: player.visited.size }
}

const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const color = '#244c41'
const label = (x, y, text, ink = color, size = 14) =>
  '<text x="' + x + '" y="' + y + '" fill="' + ink + '" font-size="' + size + '">' + escape(text) + '</text>'
const path = (d, fill, extra = '') => '<path d="' + escape(d) + '" fill="' + escape(fill) + '" ' + extra + '/>'

// Map only these fixtures to SVG. Capable surfaces would implement FlowLight and Cutaway separately.
export function view(plan, frame, key = 'a') {
  const { marks } = frame
  const out = []
  for (const [id, m] of Object.entries(marks)) {
    const owner = id.slice(0, id.lastIndexOf('/'))
    const el = id.split('/').at(-1)
    out.push('<g transform="translate(' + m.offset.join(' ') + ')">')
    if (m.type === 'Path') out.push(path(m.d, m.fill))
    if (m.type === 'Wheel') {
      out.push(path(m.d, m.fill, 'transform="rotate(' + m.phase + ' ' + m.pivot.join(' ') + ')"'))
      out.push('<circle cx="' + m.pivot[0] + '" cy="' + m.pivot[1] + '" r="4" fill="' + color + '"/>')
    }
    if (m.type === 'Liquid' && m.fraction !== null) {
      const [x, y, w, h] = m.bounds
      const clip = key + '-' + el
      out.push('<clipPath id="' + clip + '">' + path(marks[owner + '/' + m.clip].d, color) + '</clipPath>')
      out.push(
        '<rect x="' +
          x +
          '" y="' +
          (y + h * (1 - m.fraction)) +
          '" width="' +
          w +
          '" height="' +
          h * m.fraction +
          '" fill="' +
          m.fill +
          '" clip-path="url(#' +
          clip +
          ')"/>',
      )
    }
    if (m.type === 'Text') {
      const ink = m.text === null ? '#935319' : ['HIGH', 'FAULT'].includes(m.text) ? '#af3e24' : color
      out.push(label(...m.at, m.text ?? m.missing, ink))
    }
    if (m.type === 'Pipe') {
      const [pump, port] = m.from.split('.')
      const object = plan.model.definitions.Branch.objects.find((o) => o.id === pump)
      const start = plan.model.definitions[object.type].anchors[port].map((v, i) => v + object.at[i])
      const material = marks[owner + '/' + m.paint + '/trail']
      const { rate, phase, tint, spacing } = material
      const ink = rate === null ? '#a66a25' : rate === 0 ? '#8ca19b' : rate < 0 ? '#3668ac' : tint
      const d =
        'M' +
        start.join(' ') +
        ' ' +
        m.route.replace(/^C(\d+) (\d+)/, (_, a, b) => 'C' + a + ' ' + (+b + (m.bow ?? 0)))
      out.push(path(d, 'none', 'stroke="#cfdfd7" stroke-width="10"'))
      if (rate !== null && rate !== 0)
        out.push(
          path(
            d,
            'none',
            'stroke="' +
              ink +
              '" stroke-width="5" stroke-dasharray="12 ' +
              (spacing - 12) +
              '" stroke-dashoffset="' +
              -phase +
              '"',
          ),
        )
      out.push(label(268, 41, rate === null ? '?' : rate === 0 ? '0' : rate < 0 ? '←' : '→', ink, 20))
      out.push(label(-45, 37, owner.split('/').at(-1).toUpperCase(), '#647870'))
    }
    if (m.type === 'Cutaway') {
      const [x, y, w, h] = m.bounds
      out.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9" fill="#e5ede7"/>')
      out.push(label(x + 22, y + 38, 'P1   /   SECTION UNAVAILABLE', color, 15))
      out.push(label(x + 22, y + 75, 'Reduced view  ·  readings only', '#587568'))
    }
    out.push('</g>')
  }
  return out.join('\n')
}
export function proof(plan, frames) {
  const panels = [4, 9].map(
    (t, i) =>
      '<g transform="translate(' +
      800 * i +
      ' 0)">' +
      label(
        32,
        39,
        i ? '09 s    /    Reverse flow, pressure lost' : '04 s    /    Zero flow, valve open',
        color,
        19,
      ) +
      view(plan, frames[t * 4], 't' + t) +
      '</g>',
  )
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 466" font-family="sans-serif">\n' +
    '<rect width="1600" height="466" fill="#fbfaf4"/><path d="M800 20 V446" stroke="#c7d9ca"/>\n' +
    panels.join('\n') +
    '\n</svg>\n'
  )
}
