import assert from 'node:assert/strict'
import test from 'node:test'

// Toy host. Accepted is a receipt. Only rejected and completed are terminal here.
// A local draft may change while one submission is outstanding.
function control(occurrence, route, send) {
  let binding, next
  function replace(route) {
    binding = route ? { occurrence, route, measured: null, draft: null, last: null } : null
    next = 1
  }
  replace(route)
  return {
    replace,
    get state() { return binding },
    press() {
      const origin = binding
      if (!origin || origin.draft === null || origin.last?.pending) return
      const value = origin.draft
      let released = false
      return function release() {
        if (released) return
        released = true
        if (binding !== origin || binding.draft !== value || binding.last?.pending) return
        const ticket = { occurrence, route: origin.route, number: next++, value }
        origin.last = { ticket, pending: true, result: 'queued' }
        return function dispatch() {
          if (binding !== origin || origin.last.ticket !== ticket || origin.last.result !== 'queued') return
          origin.last.result = 'sent'
          send(ticket, (reply) => {
            if (binding !== origin || origin.last.ticket !== ticket || !origin.last.pending) return
            origin.last.result = reply
            origin.last.pending = reply === 'accepted'
          })
        }
      }
    },
  }
}

function activate(pump) {
  const release = pump.press()
  return release()
}

test('four controls, one changed draft, one rejection, independent measurement and immediate feedback', () => {
  const pending = []
  const station = (name) => ['left', 'right'].map((side) =>
    control(name + '/' + side, 'setHz', (ticket, reply) => pending.push({ ticket, reply })))
  const pumps = [...station('east'), ...station('west')]
  const [, east, , west] = pumps
  for (const pump of pumps) pump.state.measured = 30
  east.state.draft = 32.5
  west.state.draft = 24
  const send = activate(east)
  send()
  send()
  assert.equal(east.press(), undefined)
  assert.equal(pending.length, 1)
  east.state.draft = 35
  pending[0].reply('rejected')
  assert.deepEqual(east.state.last.ticket, { occurrence: 'east/right', route: 'setHz', number: 1, value: 32.5 })
  assert.deepEqual(pumps.map((p) => [p.state.draft, p.state.last?.result, p.state.measured]), [
    [null, undefined, 30], [35, 'rejected', 30], [null, undefined, 30], [24, undefined, 30],
  ])

  activate(east)()
  pending[1].reply('accepted')
  assert.equal(east.state.measured, 30)
  east.state.measured = 35
  assert.equal(east.state.last.pending, true)
  pending[0].reply('rejected')
  assert.equal(east.state.last.result, 'accepted')
  pending[1].reply('completed')
  pending[1].reply('accepted')
  assert.equal(east.state.last.result, 'completed')
  // A synchronous response must see the submitted value and an active recipient.
  const local = control('bench', 'test', (_, reply) => reply('rejected'))
  local.state.draft = 32.5
  activate(local)()
  assert.equal(local.state.last.result, 'rejected')
})

function interleave(a, b) {
  if (!a || !b) return [a + b]
  return [
    ...interleave(a.slice(1), b).map((s) => a[0] + s),
    ...interleave(a, b.slice(1)).map((s) => b[0] + s),
  ]
}

test('place A → B → A around press, release and dispatch', () => {
  const stale = [], staleWithNameCheck = []
  for (const order of interleave('PRD', 'BA')) {
    const sent = []
    const pump = control('east/right', 'A', (ticket) => sent.push(ticket.route))
    let release, dispatch, name
    for (const step of order) {
      if (step === 'P') {
        pump.state.draft = 32.5
        name = pump.state.route
        release = pump.press()
      } else if (step === 'R') dispatch = release()
      else if (step === 'D') {
        const crosses = !order.includes('PRD')
        if (crosses) stale.push(order)
        if (crosses && pump.state.route === name) staleWithNameCheck.push(order)
        dispatch?.()
      } else pump.replace(step)
    }
    assert.deepEqual(sent, order.includes('PRD') ? [name] : [], order)
  }
  assert.equal(stale.length, 7)
  assert.deepEqual(staleWithNameCheck, ['PRBAD', 'PBRAD', 'PBARD'])
})

test('repeating the whole public ticket cannot revive a callback, even after closing', () => {
  const replies = []
  const pump = control('east/right', 'A', (ticket, reply) => replies.push({ ticket, reply }))
  for (const route of ['A', 'B', 'A']) {
    pump.replace(route)
    pump.state.draft = 32.5
    activate(pump)()
  }
  assert.deepEqual(replies[0].ticket, replies[2].ticket)
  replies[0].reply('completed')
  assert.equal(pump.state.last.result, 'sent')
  replies[2].reply('rejected')
  assert.equal(pump.state.last.result, 'rejected')
  pump.replace(null)
  for (const { reply } of replies) reply('completed')
  assert.equal(pump.state, null)
})
