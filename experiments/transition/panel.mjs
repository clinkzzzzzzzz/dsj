import { project, pumps } from './projection.mjs'

// A diagnostic view of four known shafts. No claims about a general renderer.
// The host owns the File control and receives only an inspection request.
export function mount(element, delivery, host) {
  const next = project(delivery.work, delivery.readers)
  const nodes = []
  let active = true
  const ns = 'http://www.w3.org/2000/svg'
  function path(d, fill) {
    const shape = document.createElementNS(ns, 'path')
    shape.setAttribute('d', d)
    shape.setAttribute('fill', fill)
    return shape
  }
  function draw(time, inputs) {
    const frame = next(time, inputs)
    const rows = pumps(frame)
    if (!nodes.length) {
      for (const { id, target, intent, rotor, housing } of rows) {
        const button = document.createElement('button')
        button.dataset.pump = id
        const [side, position] = id.split('/').slice(1)
        const title = document.createElement('strong')
        title.textContent = side.toUpperCase() + ' / ' + position
        const icon = document.createElementNS(ns, 'svg')
        icon.setAttribute('viewBox', '0 0 64 64')
        const wheel = path(rotor.d, rotor.fill)
        icon.append(path(housing.d, housing.fill), wheel)
        const text = document.createElement('span')
        button.append(icon, title, text)
        button.onclick = () => host.ask({ target, intent }, answer => {
          if (active) host.publish(answer)
        })
        element.append(button)
        nodes.push({ button, wheel, text })
      }
    }
    rows.forEach(({ speed, flow, rotor }, i) => {
      const { button, wheel, text } = nodes[i]
      button.dataset.available = String(speed !== null)
      text.textContent = (speed ?? 'NO SHAFT DATA') + ' · ' + (flow ?? 'NO FLOW DATA')
      wheel.setAttribute('transform', 'rotate(' + [rotor.phase, ...rotor.pivot].join(' ') + ')')
    })
    return { rows, actual: frame.actual }
  }

  const stop = host.observe(draw)
  return () => {
    active = false
    stop()
    for (const { button } of nodes) button.onclick = null
    element.replaceChildren()
  }
}

// Trusted browser harness. The compiler, Node APIs and author source stay out.
export function exercise(render, unmount) {
  const observers = new Set(), replies = []
  const output = document.querySelector('output')
  const status = document.querySelector('small')
  let mounts = 0, stops = 0, generation = 0
  const host = {
    observe(draw) {
      mounts++
      observers.add(draw)
      return () => { stops++; observers.delete(draw) }
    },
    ask(message, reply) { replies.push({ message, reply }) },
    publish(answer) { output.textContent = answer },
  }

  function install(delivery, label) {
    project(delivery.work, delivery.readers) // check the fixture requirement before teardown
    output.textContent = 'Choose a pump to inspect'
    render(delivery, host, ++generation)
    status.textContent = label
  }
  const file = document.querySelector('input')
  file.onchange = async () => {
    const selected = file.files[0]
    try {
      install({ work: JSON.parse(await selected.text()) }, selected.name)
    } catch (error) {
      status.textContent = 'Previous panel retained · ' + error.message
    }
  }

  window.trial = {
    async compiled(revision) {
      // The deployed host can load installed modules only at these two paths.
      const delivery = revision === 1 ? await import('/installed.mjs') : await import('/revised.mjs')
      install(delivery, 'module ' + revision)
    },
    sample(t, input) {
      if (observers.size !== 1) throw Error('Expected exactly one observer')
      return [...observers][0](t, input)
    },
    answer(i, text) { replies[i].reply(text) },
    status() {
      return { mounts, stops, observers: observers.size, generation, messages: replies.map(r => r.message) }
    },
    unmount,
  }
}
