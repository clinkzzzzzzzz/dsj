import { visual, work, period } from './trace.mjs'
import { canvas2d, pen, oval, line } from './drawing.mjs'
import { plant, pump } from './plant.mjs'
const $ = (id) => document.getElementById(id)
const stage = $('stage'),
  params = new URLSearchParams(location.search)
const mode = params.get('mode') ?? 'kit'
if (!params.has('t')) document.body.classList.add('interactive')
const spatial = ['space', 'layer', 'reduced'].includes(mode)
$('mode').value = mode
$('mode').onchange = () => {
  params.set('mode', $('mode').value)
  location.search = params
}
let w = work(),
  selected = null,
  t = Number(params.get('t') ?? 1.25),
  yaw = 0
if (!Number.isFinite(t) || t < 0) t = 1.25
let running = !params.has('t'),
  last = performance.now(),
  lost = false
const view = { x: 0, y: 0, k: 1 }
let surface, labels, model, font, painter, base, overlay, scale
const current = () => w.pumps.find((p) => p.id === selected) ?? w.pumps[0]
function ui() {
  $('bind').value = current().bind
  $('tint').value = w.tint
  $('size').value = current().scale
  $('outlet').value = w.outletY
  $('gain').value = w.gain
  $('time').value = t % period
  $('play').textContent = running ? 'Pause' : 'Play'
  $('sizeLabel').hidden = $('editLabel').hidden = spatial
  $('outletLabel').hidden = $('gainLabel').hidden = !spatial || mode === 'reduced'
  $('hint').textContent =
    mode === 'reduced'
      ? 'The same readings remain available without WebGL. Seek to 4, 5, 6 and 8 seconds.'
      : spatial
        ? 'Drag to orbit. Click the housing, shaft or impeller to inspect. Flow controls the displayed FT signal independently of shaft speed.'
        : 'Select a pump. Flow changes only its displayed meter. Enable handles to drag the pump, return bend or reservoir connection. Seek to 4, 5, 6 and 8 s for zero, loss, recovery and reversal.'
}
function fail(e) {
  running = false
  lost = true
  stage.hidden = true
  document.querySelectorAll('input, button, #bind').forEach((el) => (el.disabled = true))
  $('status').textContent =
    'Unavailable · ' + e.message + ' · ' + (spatial ? 'Choose reduced instruments.' : 'Try Canvas 2D.')
  console.error(e)
  window.failure = e.message
}
function handles(d) {
  d.stroke(line(...w.tangent, 1130, 780), '#ae682f', 2)
  for (const [x, y] of [w.tangent, w.end]) d.path(oval(x, y, 9), '#fbd58f', '#70401b', 2)
}
function render(time, load = 'normal', sample = 0) {
  if (lost || !painter) return
  t = time
  const v = visual(w, time)
  if (load === 'sparse') v.pumps[1].pressure = 0.62 + 0.01 * (sample % 5)
  surface.begin(view)
  if (spatial) {
    const anchors = model?.draw(v.pumps[0], w, yaw)
    labels(painter, v, anchors, selected)
  } else if (load === 'repeat') {
    painter.path('M0 0L1600 0L1600 900L0 900Z', '#f8f8f1')
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 8; i++) {
        const n = 8 * j + i,
          p = v.pumps[n % 3]
        pump(
          painter,
          {
            ...p,
            id: 'P-' + (101 + n),
            x: 126 + 198 * i,
            y: 76 + 149 * j,
            scale: 0.82,
            angle: p.angle + n * 0.41,
          },
          false,
        )
      }
  } else {
    plant(painter, w, v, selected)
    if ($('edit').checked) handles(painter)
  }
  surface.end()
  if (selected || spatial) {
    const p = v.pumps.find((p) => p.id === current().id)
    $('info').textContent =
      `${selected ?? p.id} · ${p.id} / flow ← ${p.bind} · ${p.flow.value ?? 'lost'} m³/h · ${p.shaft.key} · ${p.shaft.value ?? 'lost'} rpm · ${Number.isFinite(p.pressure) ? p.pressure : 'lost'} MPa · ${p.alarm ? 'alarm' : 'no alarm'}`
  } else $('info').textContent = ''
  return v
}
function frame(now) {
  if (running && !lost) {
    render(t + (now - last) / 1000)
    $('time').value = t % period
  }
  last = now
  requestAnimationFrame(frame)
}
function local(e) {
  const b = stage.getBoundingClientRect()
  return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]
}
function pick(u, v) {
  if (spatial) return model?.pick(u, v)
  const batch = surface.pick?.(u, v)
  if (batch) return batch
  const x = view.x + (u * base.width) / view.k,
    y = view.y + (v * base.height) / view.k
  const p = w.pumps.find(
    (p) => Math.abs(y - p.y) < 88 * p.scale && x > p.x - 134 * p.scale && x < p.x + 77 * p.scale,
  )
  return p && { id: p.id }
}
let drag
stage.onpointerdown = (e) => {
  if (!painter || lost) return
  const [u, v] = local(e),
    x = u * 1600,
    y = v * 900
  const hit = pick(u, v)
  selected = hit?.id ?? null
  if (spatial) drag = { yaw, u }
  else if ($('edit').checked) {
    const handle = [w.tangent, w.end].find(([a, b]) => Math.hypot(x - a, y - b) < 18)
    if (handle) drag = { handle }
    else if (hit) drag = { target: current(), dx: current().x - x, dy: current().y - y }
  }
  if (drag) stage.setPointerCapture(e.pointerId)
  ui()
  render(t)
}
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
stage.onpointermove = (e) => {
  if (!drag) return
  const [u, v] = local(e)
  if (spatial) yaw = clamp(drag.yaw + (drag.u - u) * 3, -0.8, 0.8)
  else if (drag.handle) {
    const bend = drag.handle === w.tangent
    drag.handle[0] = clamp(u * 1600, bend ? 1090 : 1345, bend ? 1480 : 1460)
    drag.handle[1] = clamp(v * 900, bend ? 650 : 540, bend ? 840 : 588)
  } else {
    drag.target.x = clamp(u * 1600 + drag.dx, 590, 646)
    const center = 282 + 188 * w.pumps.indexOf(drag.target)
    drag.target.y = clamp(v * 900 + drag.dy, center - 18, center + 18)
  }
  render(t)
}
stage.onpointerup = stage.onpointercancel = () => {
  drag = null
}
$('play').onclick = () => {
  running = !running
  last = performance.now()
  ui()
}
$('time').oninput = () => {
  running = false
  render(+$('time').value)
  ui()
}
$('reset').onclick = () => {
  w = work()
  selected = null
  yaw = 0
  render(1.25)
  ui()
}
$('size').oninput = () => {
  current().scale = +$('size').value
  render(t)
}
$('bind').oninput = () => {
  current().bind = $('bind').value
  render(t)
}
$('tint').oninput = () => {
  w.tint = $('tint').value
  render(t)
}
$('outlet').onchange = () => {
  w.outletY = +$('outlet').value
  render(t)
}
$('gain').oninput = () => {
  w.gain = +$('gain').value
  render(t)
}
$('edit').onchange = () => render(t)

function onLoss(e) {
  e.preventDefault()
  lost = true
  running = false
  stage.style.visibility = 'hidden'
  $('info').textContent = ''
  $('status').textContent = 'WebGL context lost · view withdrawn. Reload or choose a reduced view.'
}
function dispose() {
  for (const canvas of [base, overlay]) canvas.removeEventListener('webglcontextlost', onLoss)
  surface?.dispose()
  model?.dispose()
  for (const gl of [surface?.gl, model?.gl]) gl?.getExtension('WEBGL_lose_context')?.loseContext()
  stage.replaceChildren()
}
async function mount() {
  const make = () => {
    const c = document.createElement('canvas')
    const width = stage.clientWidth * devicePixelRatio
    c.width = 16 * Math.max(1, Math.round(width / 16))
    c.height = (c.width * 9) / 16
    stage.append(c)
    return c
  }
  base = make()
  overlay = make()
  scale = base.width / 1600
  Object.assign(view, { k: scale, x: 0, y: 0 })
  if (spatial) {
    labels = (await import('./instruments.mjs')).instruments
    model = mode === 'reduced' ? null : (await import('./spatial.mjs')).cutaway(base)
  }
  const target = spatial ? overlay : base
  surface =
    mode === 'kit' || mode === 'layer'
      ? await (
          await import('./skia.mjs')
        ).skia(target, font, params.has('freshFont'), params.get('text') ?? 'runs')
      : mode === 'three'
        ? (await import('./planar.mjs')).planar(base, overlay)
        : canvas2d(target)
  for (const canvas of [base, overlay]) canvas.addEventListener('webglcontextlost', onLoss)
  painter = pen(surface)
  lost = false
  stage.style.visibility = 'visible'
  $('status').textContent = mode === 'reduced' ? 'Reduced · no spatial view, depth or effects.' : ''
  render(t)
  ui()
}

async function start() {
  font = await (await fetch('./output/NotoSansSC.ttf')).arrayBuffer()
  const face = await new FontFace('Water', font, { weight: '100 900' }).load()
  document.fonts.add(face)
  await mount()
  window.lab = {
    render,
    pick,
    dispose,
    mount,
    view,
    get gl() {
      return model?.gl ?? surface.gl
    },
    get work() {
      return w
    },
    get model() {
      return model
    },
    get surface() {
      return surface
    },
    get lost() {
      return lost
    },
    stats: () => ({ ...surface.stats(), ...model?.stats() }),
    turn: (a) => {
      yaw = a
      render(t)
    },
    show: (id) => {
      selected = id
      ui()
      render(t)
    },
    zoom: (x = 0, y = 0, z = 1) => {
      Object.assign(view, { x, y, k: scale * z })
      render(t)
    },
  }
  last = performance.now()
  requestAnimationFrame(frame)
}
start().catch(fail)
