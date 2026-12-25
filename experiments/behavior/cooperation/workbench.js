const byId = id => document.getElementById(id)
const events = [
  [0, 'off', 'off'], [1, 'on', 'off'], [2, 'off', 'off'], [2.25, 'on', 'off'],
  [3, 'on', 'on'], [3.75, '?', 'on'], [4, '?', '?'], [5, 'on', '?'],
  [6, 'on', 'off'], [8, 'off', 'off'],
]
let rows = []
const historyOfRules = []
const source = byId('source')
const asText = () => '[\n' + rows.map(row => '  ' + JSON.stringify(row)).join(',\n') + '\n]'
function lockDraft() {
  const dirty = source.value !== asText()
  for (const el of document.querySelectorAll('#rules select, #rules input, #rules button, #add, #undo')) {
    el.disabled = dirty
  }
  byId('undo').disabled = dirty || historyOfRules.length === 0
  byId('error').textContent = dirty ? 'Preview uses the last applied rules.' : ''
}
source.oninput = lockDraft

function edit(change) {
  const copy = structuredClone(rows)
  change(copy)
  try {
    bench.validate(copy)
    historyOfRules.push(rows)
    rows = copy
    draw()
  } catch (error) {
    draw()
    byId('error').textContent = error.message
  }
}
byId('add').onclick = () => edit(copy => copy.push(['*', '*', 'travel', 'set', 0]))
byId('undo').onclick = () => { rows = historyOfRules.pop(); draw() }
byId('apply').onclick = () => {
  try {
    const proposed = bench.validate(JSON.parse(source.value))
    historyOfRules.push(rows)
    rows = proposed
    draw()
  } catch (error) {
    byId('error').textContent = error.message + '. Preview unchanged.'
  }
}
byId('discard').onclick = () => draw()

function pick(cell, label, options, value, change) {
  const select = document.createElement('select')
  select.setAttribute('aria-label', label)
  options.forEach(option => select.add(new Option(option)))
  select.value = value
  select.onchange = () => change(select.value)
  cell.append(select)
}
events.forEach((event, i) => {
  const tr = byId('events').insertRow()
  tr.insertCell().textContent = event[0]
  for (const j of [1, 2]) {
    pick(tr.insertCell(), (j === 1 ? 'Run at ' : 'Fault at ') + event[0], bench.states, event[j],
      value => { events[i][j] = value; preview() })
  }
})

function draw() {
  byId('rules').replaceChildren()
  rows.forEach((row, i) => {
    const tr = byId('rules').insertRow()
    tr.insertCell().textContent = i + 1
    const conditions = ['*', ...bench.states]
    const labels = ['Run', 'Fault', 'Output', 'Action', 'Level', 'Seconds', 'Remove']
    const label = j => labels[j] + ' row ' + (i + 1)
    const options = [conditions, conditions, bench.outputs, bench.actions]
    options.forEach((values, j) => pick(tr.insertCell(), label(j), values, row[j], value => edit(copy => {
      const r = copy[i]
      r[j] = value
      if (j !== 3) return
      if (value === 'unknown') r.length = 4
      else {
        r[4] ??= 0
        if (value === 'set') r.length = 5
        else r[5] ??= 1
      }
    })))
    for (const j of [4, 5]) {
      const cell = tr.insertCell()
      if (row[j] === undefined) continue
      const input = document.createElement('input')
      input.type = 'number'
      input.step = 'any'
      input.value = row[j]
      input.setAttribute('aria-label', label(j))
      input.onchange = () => edit(copy => { copy[i][j] = input.valueAsNumber })
      cell.append(input)
    }
    const remove = document.createElement('button')
    remove.textContent = '×'
    remove.setAttribute('aria-label', label(6))
    remove.onclick = () => edit(copy => copy.splice(i, 1))
    tr.insertCell().append(remove)
  })
  const problems = bench.check(rows)
  byId('checks').textContent = problems.join('\n') || (rows.length ?
    'All 9 input pairs covered once per connected output.' : 'No rules yet. Add the first response above.')
  byId('checks').classList.toggle('bad', problems.length > 0)
  source.value = asText()
  lockDraft()
  preview()
}

function preview() {
  const at = Number(byId('time').value)
  const current = events.findLast(e => e[0] <= at)
  const [, run, fault] = current
  const [motion, lamp] = bench.outputs.map(out => bench.sample(rows, events, at, out))
  const position = motion.area ?? 0
  const belt = byId('drawing').value === 'Belt'
  byId('belt').setAttribute('display', belt ? 'inline' : 'none')
  byId('pump').setAttribute('display', belt ? 'none' : 'inline')
  byId('rotor').setAttribute('transform', 'rotate(' + 360 * position + ')')
  byId('stripe').setAttribute('transform', 'translate(' + 48 * (position % 1) + ' 0)')
  byId('lamp').setAttribute('opacity', lamp.value ?? 0)
  byId('status').textContent = { on: 'FAULT', off: 'Fault clear', '?': 'Fault unknown' }[fault]
  byId('frame').textContent = at + ' s'
  byId('inputs').textContent = 'Run ' + run + '  ·  Fault ' + fault +
    (current.includes('?') ? '  ·  Observation missing' : '')
  function explain(result) {
    if (result.problem) return result.problem
    if (!result.id) return 'unconnected'
    const value = result.value === null ? 'unknown' : result.value.toFixed(3)
    return value + ' from row ' + result.id + ' since ' + result.since + ' s'
  }
  byId('reason').textContent = 'Travel · ' + explain(motion) +
    (motion.problem ? '' : '\nIllustrated travel · ' + position.toFixed(4) + (belt ? ' pitches' : ' turns')) +
    '\nLight · ' + explain(lamp)
  Array.from(byId('events').rows).forEach((tr, i) => tr.classList.toggle('active', current === events[i]))
  Array.from(byId('rules').rows).forEach((tr, i) =>
    tr.classList.toggle('match', [motion.id, lamp.id].includes(i + 1)))
}
byId('time').oninput = preview
byId('drawing').onchange = preview
draw()
