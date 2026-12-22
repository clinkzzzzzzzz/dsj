// Research fixture. Invoke from this directory with npm test, or pass one task to see both diffs.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { drawing, record, fromDrawing, fromRecords } from './read.mjs'
import { tasks, move } from './edits.mjs'

const read = (file) => readFileSync(file, 'utf8')
const seed = { sheet: read('sheet.svg') }
for (const file of readdirSync('records').filter((f) => f.endsWith('.jsonc'))) {
  seed[file.slice(0, -6)] = read('records/' + file)
}

function check(m) {
  function expand(id, parents) {
    if (parents.includes(id)) throw Error('Recursive placement ' + [...parents, id].join('/'))
    if (!m.parts[id]) throw Error('Unknown definition ' + id)
    for (const n of m.parts[id].uses) expand(n.use, [...parents, id])
  }
  for (const id of Object.keys(m.parts)) expand(id, [])
  function bind(owner, item, bindings, expected) {
    const location = owner + '/' + item
    assert.deepEqual(Object.keys(bindings).sort(), Object.keys(expected).sort(), location + ' ports')
    for (const [key, unit] of Object.entries(expected)) {
      const ref = bindings[key]
      const [input, member, extra] = ref?.split('.') ?? []
      const type = m.parts[owner].inputs[input]
      const actual = member && type === 'Train' ? m.train[member] : type
      if (!actual || extra || (member && type !== 'Train') || actual !== unit) {
        throw Error(location + '.' + key + ' expects ' + unit + ', received ' + ref + ' (' + (actual ?? '?') + ')')
      }
    }
  }
  for (const [owner, part] of Object.entries(m.parts)) {
    for (const n of part.uses) bind(owner, n.id, n.bind, m.parts[n.use].inputs)
  }
  for (const line of m.pipes) {
    bind('Station', line.id, line.bind, { flow: 'm³/h', pressure: 'MPa' })
    const pump = m.parts.Station.uses.find((n) => n.id + '.out' === line.from && n.use === 'Pump')
    assert.ok(pump, 'Unknown endpoint ' + line.from)
    const start = 'M' + (pump.x + m.out[0]) + ' ' + (pump.y + m.out[1]) + ' '
    assert.ok(line.path.startsWith(start), line.id + ' disconnected from ' + line.from)
    assert.equal(line.material, 'stream')
  }
  bind('Section', 'cutaway', m.view.bind, { shaft: 'rpm', current: 'm³/h', light: 'MPa' })
  for (const id of m.view.keep) assert.ok(m.text[id], 'Missing reduced reading ' + id)
  for (const sample of m.preview) {
    assert.deepEqual(Object.keys(sample).sort(), Object.keys(m.parts.Pump.inputs).sort())
  }
  return m
}

function records({ sheet, ...source }) {
  return check(fromRecords(Object.entries(source).map(([name, text]) => record(text, name + '.jsonc').value)))
}
function svg({ sheet }) {
  return check(fromDrawing(drawing(sheet)))
}
function reopen(s) {
  const m = records(s)
  assert.deepEqual(m, svg(s))
  return m
}

// Resolve dotted references to logical input names. No network, DSL interpreter or drawing.
function instances(m) {
  const placements = {}
  function walk(part, path, ports) {
    for (const node of part.uses) {
      const next = path + '/' + node.id
      const bind = {}
      for (const [name, expr] of Object.entries(node.bind)) {
        const [key, ...rest] = expr.split('.')
        bind[name] = [ports[key], ...rest].join('.')
      }
      placements[next] = { ...node, bind }
      walk(m.parts[node.use], next, bind)
    }
  }
  const entry = m.parts.Review
  walk(entry, 'Review', Object.fromEntries(Object.keys(entry.inputs).map((k) => [k, k])))
  return placements
}

const base = reopen(seed)
const initial = instances(base)
const station = 'Review/transfer/'
const p1 = station + 'p1',
  p2 = station + 'p2'
assert.equal(initial[p1].bind.speed, 'north.rpm')
assert.equal(initial[station + 'v1'].bind.open, 'north.valveOpen')
assert.equal(initial['Review/detail'].bind.pressure, 'north.pressure')
assert.deepEqual(base.fill, { value: 'fraction', missing: 'hide' })
assert.equal(base.clip, 'vessel')
assert.equal(base.view.label, 'SECTION UNAVAILABLE')
assert.equal(base.material.pressureLoss, 'fixed')
assert.equal(base.activate, 'inspect')
assert.equal(base.capacity, 120)
assert.deepEqual(base.pivot, [32, 32])
assert.deepEqual(base.view.keep, ['shaft', 'rate', 'pt'])

// One-second held samples. Test the stated preview recipe without evaluating source code.
function preview(m, key) {
  assert.equal(m.spin, key + ' * 0.1')
  assert.equal(m.spinUnit, 'deg/s')
  assert.equal(m.spinLoss, 'hold')
  let degrees = 0
  return m.preview.map((row) => {
    if (row[key] !== null) degrees += row[key] * 0.1
    return degrees
  })
}
assert.deepEqual(preview(base, 'speed'), [90, 30, 30, 30])

function run(task) {
  const src = { ...seed }
  tasks[task](src)
  const m = reopen(src)
  const places = instances(m)
  const pumps = Object.values(places).filter((n) => n.use === 'Pump')
  assert.equal(pumps.length, { fourth: 4, reuse: 6, generate: 4 }[task] ?? 3)
  for (const pump of pumps) assert.equal(pump.inspect, 'inspect')
  assert.equal(m.text.meter[0], base.text.meter[0])
  for (const key of ['station', 'sheet']) assert.ok(src[key].includes('Check speed with the commissioning team.'))
  assert.deepEqual(preview(m, task === 'rename' ? 'shaftSpeed' : 'speed'), preview(base, 'speed'))
  switch (task) {
    case 'fourth':
      assert.equal(places[station + 'p4'].bind.flow, 'spare.flow')
      assert.equal(places[station + 'v4'].bind.open, 'spare.valveOpen')
      assert.ok(m.header.endsWith('V410') && m.pipes[3].path.endsWith('410 H390'))
      break
    case 'rebind':
      assert.deepEqual(places[p2].bind, { ...initial[p2].bind, speed: 'south.rpm' })
      assert.deepEqual(places[p1], initial[p1])
      break
    case 'resource':
      assert.equal(m.material.effect, 'lab.soft@1')
      break
    case 'ink':
      assert.deepEqual(
        pumps.map((p) => p.ink),
        [undefined, '#ae521f', undefined],
      )
      break
    case 'housing':
      assert.equal(m.housing, 3)
      break
    case 'move':
      assert.equal(places[p1].x, 93)
      assert.deepEqual(places[p1].bind, initial[p1].bind)
      assert.ok(m.pipes[0].path.startsWith('M157 60 '))
      move(src, 93, 73)
      assert.deepEqual(src, seed)
      move(src)
      assert.deepEqual(reopen(src), m)
      break
    case 'bend':
      assert.ok(m.pipes[0].path.includes('C170 40 204 80'))
      assert.deepEqual(m.material, base.material)
      assert.deepEqual(m.pipes[0].bind, base.pipes[0].bind)
      break
    case 'rename':
      assert.equal(places[p2].bind.shaftSpeed, 'middle.rpm')
      assert.equal(m.text.speedReadout[0], "format(shaftSpeed, '0 rpm')")
      assert.ok(src.pump.includes('Slow the displayed speed.') && src.sheet.includes('Slow the displayed speed.'))
      break
    case 'parameter':
      assert.equal(m.material.spacing, 28)
      break
    case 'extract':
      assert.equal(places[p2 + '/blade'].bind.speed, 'middle.rpm')
      assert.equal(places[p2 + '/blade'].ink, 'rotorInk')
      assert.deepEqual(m.pivot, base.pivot)
      break
    case 'reuse': {
      const west = 'Review/west/p2'
      assert.equal(places[west].bind.speed, 'westB.rpm')
      assert.equal(places[p2].bind.speed, 'middle.rpm')
      // A store keyed by local IDs would alias six pumps into three entries.
      assert.equal(new Set(pumps.map((n) => n.id)).size, 3)
      const paths = Object.keys(places).filter((path) => places[path].use === 'Pump')
      assert.equal(paths.length, 6)
      break
    }
    case 'generate':
      assert.equal(places['Review/washPump'].bind.flow, 'wash.flow')
      break
  }
  return src
}

function negatives() {
  const reject = (build, source, reason) => assert.throws(() => build(source), reason)
  reject(records, { ...seed, station: seed.station.replace('b.rpm', 'b.flow') }, /Station\/p2.speed expects rpm/)
  reject(svg, { ...seed, sheet: seed.sheet.replace('b.rpm', 'b.flow') }, /Station\/p2.speed expects rpm/)
  reject(records, { ...seed, station: seed.station.replace('"Valve"', '"Station"') }, /Recursive placement/)
  reject(svg, { ...seed, sheet: seed.sheet.replace('#Valve', '#Station') }, /Recursive placement/)
  reject(svg, { ...seed, sheet: seed.sheet.replace('#Pump', '#Gone') }, /unresolved #Gone/)
  reject(records, { ...seed, station: seed.station.replace('"Pump"', '"Gone"') }, /Unknown endpoint/)
  reject(records, { ...seed, station: seed.station.replace('"p2"', '"p1"') }, /Duplicate item/)
  reject(svg, { ...seed, sheet: seed.sheet.replace('id="p2"', 'id="p1"') }, /Duplicate id/)
  reject(records, { ...seed, pump: seed.pump.replace('"inputs":', '"id": 0, "inputs":') }, /Duplicate key/)
  reject(records, { ...seed, pump: seed.pump.slice(0, -2) }, /CloseBraceExpected/)
  reject(svg, { ...seed, sheet: seed.sheet.slice(0, -8) }, /unclosed tag/i)
  reject(svg, { ...seed, sheet: seed.sheet.replace('x="73"', 'x="93"') }, /line1 disconnected/)
  reject(
    records,
    { ...seed, section: seed.section.replace('"rate", "pt"', '"rate", "gone"') },
    /Missing reduced reading/,
  )
  reject(
    svg,
    { ...seed, sheet: seed.sheet.replace('shaft rate pt', 'shaft rate gone') },
    /Missing reduced reading/,
  )
  const partial = { ...seed }
  tasks.rename(partial)
  reject(records, { ...partial, station: seed.station }, /ports/)
  reject(
    svg,
    { ...partial, sheet: partial.sheet.replace('d:shaftSpeed="b.rpm"', 'd:speed="b.rpm"') },
    /expects rpm/,
  )

  // External changes shift source offsets. Reparse by identity on a disposable copy.
  const other = { ...seed }
  tasks.rebind(other)
  other.station = '// External edit\n' + other.station
  other.sheet = '<!-- External edit -->\n' + other.sheet
  // Keep a text-only expression and unfamiliar annotation outside the handle's scope.
  const custom = "trim(format(flow, '+0.00 m³/h'))"
  other.station = other.station.replace('"review": {', '"review": { "external": [0, false, null],')
  other.pump = other.pump.replace(base.text.meter[0], custom)
  other.sheet = other.sheet.replace(base.text.meter[0], custom)
  const draft = { ...other }
  move(draft)
  assert.equal(reopen(draft).text.meter[0], custom)
  assert.ok(draft.station.includes('"external": [0, false, null]'))
  const next = instances(reopen(draft))
  assert.equal(next[p1].x, 93)
  assert.equal(next[p2].bind.speed, 'south.rpm')
  assert.throws(() => move({ ...draft }, 73, 110), /Conflict at Station\/p1.x/)
  move(draft, 93, 73)
  assert.deepEqual(draft, other)
}

// Optional real tool round trip. Operate only on copies, with Emacs in text mode.
function editors() {
  const cwd = mkdtempSync(join(tmpdir(), 'dsj-roundtrip-'))
  try {
    const file = (name) => join(cwd, name)
    writeFileSync(file('station.jsonc'), seed.station)
    writeFileSync(file('sheet.svg'), seed.sheet)
    execFileSync(
      'emacs',
      [
        '-Q',
        '--batch',
        '--eval',
        `(let ((auto-mode-alist nil) (magic-mode-alist nil) (magic-fallback-mode-alist nil))
      (dolist (file '("station.jsonc" "sheet.svg"))
        (find-file file) (goto-char (point-min)) (search-forward "b.rpm")
        (replace-match "c.rpm" t t) (save-buffer)))`,
      ],
      { cwd },
    )
    const external = { ...seed, station: read(file('station.jsonc')), sheet: read(file('sheet.svg')) }
    assert.deepEqual(external, run('rebind'))
    assert.equal(instances(reopen(external))[p2].bind.speed, 'south.rpm')
    console.log('Emacs matched both targeted edits exactly.')
    function exportSheet(name, actions = []) {
      execFileSync('inkscape', ['sheet.svg', ...actions, '--export-plain-svg', '--export-filename=' + name], {
        cwd,
        stdio: 'pipe',
      })
      return read(file(name))
    }
    const clean = exportSheet('plain.svg')
    assert.deepEqual(svg({ sheet: clean }), records(external))
    console.log('Inkscape retained the checked projection in', clean.trimEnd().split('\n').length, 'lines.')
    const moved = exportSheet('moved.svg', ['--actions=select-by-id:p1;transform-translate:20,0'])
    assert.throws(() => svg({ sheet: moved }), /line1 disconnected/)
    const repaired = moved.replace('M137 60 C', 'M157 60 C')
    move(external)
    assert.deepEqual(svg({ sheet: repaired }), records(external))
    console.log('Detected the disconnected pipe and verified the repaired endpoint.')
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

// Compare two independent patches from the *same* revision using Git's line merge.
function merges() {
  const cwd = mkdtempSync(join(tmpdir(), 'dsj-merge-'))
  try {
    for (const [a, b] of [
      ['move', 'rebind'],
      ['move', 'bend'],
      ['rename', 'rebind'],
    ]) {
      const left = run(a),
        right = run(b)
      for (const name of ['station', 'sheet']) {
        const versions = [left, seed, right].map((s, i) => {
          const file = join(cwd, String(i))
          writeFileSync(file, s[name])
          return file
        })
        const merge = spawnSync('git', ['merge-file', '-p', ...versions], { encoding: 'utf8' })
        const conflict = a === 'rename' || (b === 'bend' && name === 'sheet')
        assert.equal(merge.status, conflict ? 1 : 0, merge.stderr)
        if (!conflict) {
          const combined = { ...left }
          tasks[b](combined)
          assert.equal(merge.stdout, combined[name])
          reopen(combined)
        }
        console.log(a, b, name, conflict ? 'conflict' : 'clean')
      }
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

function diff(src) {
  const cwd = mkdtempSync(join(tmpdir(), 'dsj-edits-'))
  try {
    for (const [dir, files] of Object.entries({ before: seed, after: src })) {
      mkdirSync(join(cwd, dir))
      for (const [name, text] of Object.entries(files)) {
        writeFileSync(join(cwd, dir, name + (name === 'sheet' ? '.svg' : '.jsonc')), text)
      }
    }
    const result = spawnSync(
      'git',
      ['diff', '--no-index', '--no-ext-diff', '--no-color', '-U0', 'before', 'after'],
      { cwd, encoding: 'utf8' },
    )
    assert.equal(result.status, 1, result.stderr)
    process.stdout.write(result.stdout)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

const task = process.argv[2]
if (task === 'merge') {
  merges()
} else if (task === 'editors') {
  editors()
} else if (task) {
  assert.ok(Object.hasOwn(tasks, task), 'Choose one of ' + Object.keys(tasks).join(', '))
  diff(run(task))
} else {
  for (const name of Object.keys(tasks)) {
    const next = run(name)
    console.log(
      name.padEnd(12),
      Object.keys(next)
        .filter((f) => seed[f] !== next[f])
        .join(', '),
    )
  }
  negatives()
  console.log('Both sources passed the paired edits, negative checks and revision exercise.')
}
