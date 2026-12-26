import assert from 'node:assert/strict'
import test from 'node:test'
import { inspection as before } from './before.mjs'
import { inspection } from './inspection.mjs'

const orders = [['manual', 'label'], ['label', 'manual']]

// The reviewer's case. Read both annotations, including the selection they name.
function nested(make, order) {
  const view = make()
  for (const key of order) {
    view.add(key, (target, done) => {
      if (key === 'manual' && target === 'east') view.select('west')
      done(key + ' ' + target)
    })
  }
  view.select('east')
  return view.read()
}

test('control from a5343cb mixes two selections in one order, revised fixture accepts both', () => {
  const west = { selected: 'west', annotations: { manual: 'manual west', label: 'label west' } }
  assert.deepEqual(nested(before, orders[0]), {
    selected: 'west', annotations: { manual: 'manual west', label: 'label east' },
  })
  assert.deepEqual(nested(before, orders[1]), west)
  for (const order of orders) assert.deepEqual(nested(inspection, order), west)
})

// Two deliberately narrow rivals for the single-redirect experiment.
function queued() {
  const view = before(), pending = []
  let busy = false
  return { ...view, select(target) {
    pending.push(target)
    if (busy) return
    busy = true
    while (pending.length) view.select(pending.shift())
    busy = false
  } }
}

function interrupt() {
  const readers = new Map(), annotations = {}
  let selected, current
  return {
    add(name, load) { readers.set(name, load) },
    select(target) {
      selected = target
      const turn = current = Symbol()
      for (const [key, load] of readers) {
        if (current !== turn) break
        load(target, (value) => {
          if (current === turn) annotations[key] = value
        })
      }
    },
    read() { return { selected, annotations: { ...annotations } } },
  }
}

function ordersOf(names) {
  return names.length ? names.flatMap((key) =>
    ordersOf(names.filter((n) => n !== key)).map((rest) => [key, ...rest])) : [[]]
}

test('measure final mismatches, incomplete east delivery and mixed reads inside providers separately', () => {
  const names = ['manual', 'label', 'pin', 'count']
  function measure(make) {
    let wrongEnd = 0, skipped = 0, mixed = 0
    for (const order of ordersOf(names)) {
      const view = make()
      const east = [], reads = []
      for (const key of order) {
        view.add(key, (target, done) => {
          if (target === 'east') {
            east.push(key)
            reads.push(view.read())
            if (key === 'manual') view.select('west')
          }
          done(target)
        })
      }
      view.select('north')
      view.select('east')
      const { selected, annotations } = view.read()
      if (selected !== 'west' || names.some((key) => annotations[key] !== 'west')) wrongEnd++
      if (east.length !== names.length) skipped++
      if (reads.some((r) => Object.values(r.annotations).includes('north'))) mixed++
    }
    return [wrongEnd, skipped, mixed]
  }
  assert.deepEqual(measure(before), [18, 0, 24])
  assert.deepEqual(measure(interrupt), [0, 18, 24])
  assert.deepEqual(measure(queued), [0, 0, 24])
  assert.deepEqual(measure(inspection), [0, 0, 0])
})

test('a callback can fire before the next provider starts, even on a repeated selection', () => {
  const view = inspection(), replies = []
  let during
  view.add('manual', (_, done) => {
    done('manual')
    if (replies.length) {
      replies[0]('old')
      during = view.read()
    }
  })
  view.add('label', (_, done) => replies.push(done))
  view.select('east')
  view.select('east')
  assert.deepEqual(during.annotations, { manual: 'loading', label: 'loading' })
  assert.deepEqual(view.read().annotations, { manual: 'manual', label: 'loading' })
  replies[1]('new')
  replies[1]('duplicate')
  assert.equal(view.read().annotations.label, 'new')
})

test('withdrawal is immediate, admission waits for the next selection and one failure stays local', () => {
  const view = inspection(), called = []
  view.add('manual', (target, done) => {
    if (target === 'east') {
      remove()
      view.add('label', (id, finish) => { called.push(id); finish(id) })
      throw Error('offline')
    }
    done(target)
  })
  const remove = view.add('label', () => called.push('retired'))
  view.add('pin', (id, done) => done(id))
  view.select('east')
  assert.deepEqual(called, [])
  assert.deepEqual(view.read().annotations, { manual: 'failed', label: 'inactive', pin: 'east' })
  assert.deepEqual(view.problems, [['east', 'manual', 'offline']])
  view.select('west')
  assert.deepEqual(called, ['west'])
  assert.equal(view.read().annotations.label, 'west')
})

test('two proposals for one next selection need a decision even with a queue', () => {
  function run(make, order) {
    const view = make()
    for (const name of order) view.add(name, (target, done) => {
      if (target === 'east') view.select(name === 'manual' ? 'west' : 'north')
      done(target)
    })
    view.select('east')
    return [view.read().selected, view.problems]
  }
  assert.deepEqual(orders.map((order) => run(queued, order)[0]), ['north', 'west'])
  for (const order of orders) assert.deepEqual(run(inspection, order),
    ['east', [['east', 'competing selections', ['north', 'west']]]])
})

test('withdrawing a proposal cannot undo an earlier call outside the selection owner', () => {
  for (const retire of [false, true]) {
    const view = inspection(), alreadySent = []
    const remove = view.add('manual', (target, done) => {
      if (target !== 'east') return
      view.select('west')
      alreadySent.push('open west')
      done('premature')
      if (retire) remove()
      else throw Error('unavailable')
    })
    view.select('east')
    assert.equal(view.read().selected, 'east')
    assert.equal(view.read().annotations.manual, retire ? undefined : 'failed')
    assert.deepEqual(alreadySent, ['open west'])
  }
})

test('an immediate chain can be infinite with no recursive stack and no property cycle', () => {
  const view = inspection(4), seen = []
  view.add('manual', (target, done) => {
    seen.push(target)
    if (target !== 'stop') view.select(target === 'east' ? 'west' : 'east')
    done(target)
  })
  view.select('east')
  assert.deepEqual(seen, ['east', 'west', 'east', 'west'])
  assert.deepEqual(view.problems, [['chain stopped', 4, 'east']])
  assert.deepEqual(view.read(), { selected: 'west', annotations: { manual: 'west' } })
  view.select('stop')
  assert.equal(view.read().selected, 'stop')
})

test('an obsolete lookup can start fresh work if given unrestricted selection authority', async () => {
  async function trial(scoped, superseded) {
    const view = inspection()
    let work
    view.add('manual', (target, done, propose) => {
      if (target !== 'east') return done(target)
      const request = scoped ? propose : view.select
      work = Promise.resolve().then(() => {
        request('south')
        done('east')
      })
    })
    view.select('east')
    if (superseded) view.select('west')
    await work
    const { selected, annotations } = view.read()
    assert.equal(annotations.manual, selected)
    return selected
  }
  assert.equal(await trial(false, true), 'south')
  assert.equal(await trial(true, true), 'west')
  assert.equal(await trial(true, false), 'south')
})
