import assert from 'node:assert/strict'
import test from 'node:test'

test('a transient comparison can start a lasting highlight between two normal snapshots', () => {
  const values = [60, 68, 76, 84]
  const normal = values.flatMap((v) => values.filter((limit) => v < limit).map((limit) => [v, limit]))
  let changes = 0, differs = 0
  const high = ([v, limit]) => v >= limit
  for (const [v, limit] of normal) {
    for (const [next, newLimit] of normal) {
      if (v === next || limit === newLimit) continue
      changes++
      assert.equal(high([next, newLimit]), false)
      const volumeFirst = high([next, limit])
      const limitFirst = high([v, newLimit])
      if (volumeFirst !== limitFirst) differs++
    }
  }
  assert.deepEqual([changes, differs], [14, 10])
})

test('one panel toggle per activation, even when two authors forward the same intent', () => {
  // Local activation identities are unique for this trial. Paths can split and rejoin.
  const edges = [
    { id: 1, pump: 'east/right', route: 'pump' },
    { id: 1, pump: 'east/right', route: 'station' },
    { id: 2, pump: 'east/right', route: 'pump' },
  ]
  function run(key) {
    const handled = new Set(), transitions = []
    let open = false
    for (const edge of edges) {
      if (handled.has(key(edge))) continue
      handled.add(key(edge))
      open = !open
      transitions.push(open)
    }
    return transitions
  }
  assert.deepEqual(run((e) => e), [true, false, true])
  assert.deepEqual(run((e) => e.pump), [true])
  assert.deepEqual(run((e) => e.id), [true, false])
})

// One owner publishes its current selection. Two separately supplied annotations
// observe inspections. Names are local here and the test controls completion order.
function inspection() {
  let selected = null
  const readers = new Map()
  function add(name, load) {
    if (readers.has(name)) throw Error('occupied annotation')
    const cell = { load, value: 'inactive', run: 0 }
    readers.set(name, cell)
    return () => {
      if (readers.get(name) === cell) readers.delete(name)
    }
  }
  function select(pump) {
    selected = pump
    for (const [name, cell] of readers) {
      const run = ++cell.run
      cell.value = 'loading'
      cell.load(pump, (result) => {
        if (readers.get(name) === cell && cell.run === run) cell.value = result
      })
    }
  }
  function read() {
    return { selected, annotations: Object.fromEntries([...readers].map(([k, v]) => [k, v.value])) }
  }
  return { add, select, read }
}

test('same selection, new run and replaced provider each require a different check', () => {
  const view = inspection(), pending = []
  const defer = (_, done) => pending.push(done)
  const remove = view.add('manual', defer)
  const label = (prefix) => (pump, done) => done(prefix + pump)
  view.add('label', label('Inspect '))
  assert.throws(() => view.add('label', defer), /occupied/)
  view.select('east')
  view.select('east')
  pending[1]('failed')
  pending[0]('page 1')
  assert.deepEqual(view.read(), {
    selected: 'east', annotations: { manual: 'failed', label: 'Inspect east' },
  })
  view.select('west')
  remove()
  assert.deepEqual(view.read(), { selected: 'west', annotations: { label: 'Inspect west' } })
  view.add('manual', defer)
  remove()
  assert.equal(view.read().annotations.manual, 'inactive')
  view.select('east')
  pending[3]('new manual')
  pending[0]('old provider, same run number')
  pending[2]('west')
  assert.deepEqual(view.read(), {
    selected: 'east', annotations: { manual: 'new manual', label: 'Inspect east' },
  })
})
