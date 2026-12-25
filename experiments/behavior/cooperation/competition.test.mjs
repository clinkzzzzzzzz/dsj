import test from 'node:test'
import assert from 'node:assert/strict'
import { inspection } from '../review/inspection.mjs'

const orders = [['manual', 'label'], ['label', 'manual']]
const nextTarget = { manual: 'west', label: 'north' }

test('owner reproduction at 8a5b785 · both orders, immediate and Promise callbacks, ten times each', async () => {
  for (let repeat = 0; repeat < 10; repeat++) {
    for (const order of orders) {
      for (const isAsync of [false, true]) {
        const view = inspection()
        const jobs = []
        for (const name of order) {
          view.add(name, (target, done, propose) => {
            if (target !== 'east') return done(target)
            const next = () => {
              propose(name === 'manual' ? 'west' : 'north')
              done(target)
            }
            if (isAsync) jobs.push(Promise.resolve().then(next))
            else next()
          })
        }
        view.select('east')
        await Promise.all(jobs)
        const selected = isAsync ? nextTarget[order[0]] : 'east'
        assert.deepEqual(view.read(), { selected, annotations: { manual: selected, label: selected } })
        assert.deepEqual(view.problems, isAsync ? [] : [['east', 'competing selections', ['north', 'west']]])
      }
    }
  }
})

test('control delivery separately · first eligible proposal wins even without finishing its annotation', async () => {
  for (const members of orders) {
    for (const delivery of orders) {
      for (const immediate of [false, true]) {
        const view = inspection()
        const later = new Map()
        for (const name of members) {
          view.add(name, (target, done, propose) => {
            if (target !== 'east') return done(target)
            const offer = () => propose(nextTarget[name]) // no east done()
            if (immediate && name === delivery[0]) offer()
            else later.set(name, offer)
          })
        }
        view.select('east')
        for (const name of delivery) if (later.has(name)) await Promise.resolve().then(later.get(name))
        assert.equal(view.read().selected, nextTarget[delivery[0]])
        assert.deepEqual(view.problems, [])
      }
    }
  }
})

test('same provider fault after proposing · only the immediate attempt is discarded', async () => {
  for (const deferred of [false, true]) {
    const view = inspection()
    let job
    view.add('manual', (target, done, propose) => {
      if (target !== 'east') return done(target)
      function offer() {
        propose('west')
        throw Error('lookup failed')
      }
      if (deferred) job = Promise.resolve().then(offer)
      else offer()
    })
    view.select('east')
    if (deferred) {
      await assert.rejects(job, /lookup failed/) // captured by the harness outside the fixture
      assert.deepEqual(view.problems, [])
      assert.deepEqual(view.read(), { selected: 'west', annotations: { manual: 'west' } })
    } else {
      assert.deepEqual(view.problems, [['east', 'manual', 'lookup failed']])
      assert.deepEqual(view.read(), { selected: 'east', annotations: { manual: 'failed' } })
    }
  }
})

test('finishing an annotation also surrenders proposal rights in the earlier candidate', async () => {
  const view = inspection()
  let proposeAfter
  view.add('manual', (target, done, propose) => {
    done(target)
    proposeAfter = () => propose('west')
  })
  view.select('east')
  await Promise.resolve().then(proposeAfter)
  assert.equal(view.read().selected, 'east')
  assert.deepEqual(view.problems, [])
})

test('the limit is local to one call · a finite chain can cross it between calls', async () => {
  const view = inspection(2)
  const visits = []
  view.add('redirect', (target, done, propose) => {
    visits.push(target)
    if (visits.length < 12) queueMicrotask(() => propose(target === 'east' ? 'west' : 'east'))
    else done(target)
  })
  view.select('east')
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(visits.length, 12)
  assert.deepEqual(view.problems, [])
})

// Two contrasting task promises, with one responsible decision per invocation.
// Every named participant owes one final answer. null explicitly declines.
// In the inclusive case failure, withdrawal or owner cutoff before all answers
// prevents action. In the race a valid offer can win despite an earlier failure.
function decision(names, policy, record) {
  const missing = new Set(names), trace = [], offers = []
  let closed, failed = false
  function finish(reason, value) {
    closed = reason
    trace.push([reason, value])
    if (value !== undefined) record.push(value)
  }
  function answer(name, value) {
    if (closed || !missing.delete(name)) {
      trace.push([name, 'ignored', closed || 'ineligible or duplicate', value])
      return
    }
    trace.push([name, value])
    if (value instanceof Error) failed = true
    else if (value !== null) {
      offers.push(value)
      if (policy === 'race') return finish('first', value)
    }
    if (missing.size) return
    if (failed) return finish('incomplete')
    if (offers.length > 1) return finish('conflict')
    finish(offers.length ? 'single' : 'none', offers[0])
  }
  return {
    answer, trace,
    get status() { return closed || 'waiting' },
    stop(reason) {
      if (!closed) {
        trace.push(['missing', ...missing])
        finish(reason)
      }
    },
  }
}

const schedules = [
  ['both now', ['manual', 'label'], []],
  ['manual now', ['manual'], ['label']],
  ['label now', ['label'], ['manual']],
  ['manual later first', [], orders[0]],
  ['label later first', [], orders[1]],
]

test('same offers over ten schedules · inclusive refusal and an explicit race disagree', async () => {
  const results = { inclusive: [], race: [] }
  for (const policy of Object.keys(results)) {
    for (const names of orders) {
      for (const [scenario, now, later] of schedules) {
        const sent = []
        const owner = decision(names, policy, sent)
        const respond = name => owner.answer(name, nextTarget[name])
        for (const name of names) if (now.includes(name)) respond(name)
        for (const name of later) await Promise.resolve().then(() => respond(name))
        const first = names.find(name => now.includes(name)) ?? later[0]
        if (policy === 'inclusive') {
          assert.equal(owner.status, 'conflict', scenario)
          assert.deepEqual(sent, [])
        } else {
          assert.deepEqual(sent, [nextTarget[first]])
          assert.deepEqual(owner.trace.at(-1).slice(1, 3), ['ignored', 'first'])
        }
        results[policy].push(sent[0] ?? 'east')
      }
    }
  }
  assert.deepEqual(results.inclusive, Array(10).fill('east'))
  assert.equal(results.race.filter(x => x === 'west').length, 5)
  assert.equal(results.race.filter(x => x === 'north').length, 5)
})

test('same prefix, different legitimate endings · silence cannot count as consent', () => {
  for (const [ending, status, actions] of [
    [null, 'single', ['west']], ['north', 'conflict', []], ['west', 'conflict', []],
    [Error('failed'), 'incomplete', []], ['withdrawn', 'withdrawn', []],
    ['cutoff', 'cutoff', []], ['superseded', 'superseded', []],
  ]) {
    const sent = []
    const owner = decision(orders[0], 'inclusive', sent)
    owner.answer('manual', 'west')
    owner.answer('manual', null)
    owner.answer('newcomer', 'west')
    assert.equal(owner.status, 'waiting')
    assert.deepEqual(sent, [])
    if (['withdrawn', 'cutoff', 'superseded'].includes(ending)) owner.stop(ending)
    else owner.answer('label', ending)
    owner.answer('label', 'south')
    assert.equal(owner.status, status)
    assert.deepEqual(sent, actions)
    assert.equal(owner.trace.at(-1)[2], status)
  }
})

test('local agreement in each view cannot guarantee a single outward action', () => {
  // Two views of one activation, each assuming it owns dispatch. Same participants.
  for (const second of orders) {
    const sent = []
    for (const arrival of [orders[0], second]) {
      const view = decision(orders[0], 'race', sent)
      for (const name of arrival) view.answer(name, nextTarget[name])
    }
    assert.deepEqual(sent, ['west', nextTarget[second[0]]]) // duplicate OR inconsistent
    const once = []
    const shared = decision(orders[0], 'inclusive', once)
    for (const arrival of [orders[0], second]) {
      for (const name of arrival) shared.answer(name, nextTarget[name])
    }
    assert.equal(shared.status, 'conflict')
    assert.deepEqual(once, [])
  }
})

test('new east, same provider names · binding the reply to its own decision matters', async () => {
  for (const remember of [false, true]) {
    const sent = []
    const original = decision(orders[0], 'inclusive', sent)
    let current = original
    const late = Promise.resolve().then(() => (remember ? original : current).answer('manual', 'west'))
    original.stop('superseded')
    current = decision(orders[0], 'inclusive', sent) // a new east after a change of target
    current.answer('label', null)
    await late
    current.answer('manual', 'north')
    assert.deepEqual(sent, [remember ? 'north' : 'west'])
    assert.equal(current.status, 'single')
  }
})
