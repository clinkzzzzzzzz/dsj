import test from 'node:test'
import assert from 'node:assert/strict'

// Choices for one example with a single open panel. A station owns one session
// per still-bound control. The host can issue a stable receipt and look it up.
// Binding identity is supplied by the scene. No lookup by displayed name.
function station(closePolicy = 'keep draft') {
  const sessions = new Map(), sent = [], results = new Map()
  let visible, connected = true, permitted = true
  function close() {
    if (visible && closePolicy === 'discard draft') visible.draft = null
    visible = undefined
  }
  function status() {
    if (!visible?.receipt) return 'none'
    if (!permitted) return 'restricted'
    return connected ? results.get(visible.receipt) ?? 'unknown' : 'unknown'
  }
  function canSend() {
    return !!visible && visible.draft !== null && connected && permitted &&
      ['none', 'rejected', 'completed'].includes(status())
  }
  return {
    sent, results,
    open(binding) {
      close()
      if (!sessions.has(binding)) sessions.set(binding, { binding, draft: null })
      visible = sessions.get(binding)
    },
    close,
    retire(binding) {
      if (visible?.binding === binding) close()
      sessions.delete(binding)
    },
    edit(value) { visible.draft = value },
    connect(value) { connected = value },
    grant(value) { permitted = value },
    submit() {
      if (!canSend()) return
      const receipt = { target: visible.binding.name, submitted: visible.draft }
      visible.receipt = receipt
      results.set(receipt, 'sent')
      sent.push(receipt)
      return receipt
    },
    read() {
      if (!visible) return null
      if (!permitted) return { status: 'restricted' }
      return {
        target: visible.binding.name, measured: connected ? visible.binding.measured : null,
        draft: visible.draft, submitted: visible.receipt?.submitted, status: status(), canSend: canSend(),
      }
    },
  }
}

test('close, loss, switch and reopen · the measurement and the draft cannot answer for the host', () => {
  for (const policy of ['keep draft', 'discard draft']) {
    const panel = station(policy)
    const a = { name: 'A', measured: 30 }, b = { name: 'B', measured: 18 }
    panel.open(a)
    panel.edit(32.5)
    const original = panel.submit()
    panel.results.set(original, 'accepted')
    panel.edit(35)
    a.measured = 32.5
    assert.deepEqual(panel.read(), {
      target: 'A', measured: 32.5, draft: 35, submitted: 32.5, status: 'accepted', canSend: false,
    })
    panel.connect(false)
    panel.close()
    assert.equal(panel.read(), null)
    panel.open(b)
    panel.edit(24)
    panel.results.set(original, 'rejected')
    assert.equal(panel.read().status, 'none')
    assert.equal(panel.read().draft, 24)
    panel.open(a)
    assert.equal(panel.read().status, 'unknown')
    assert.equal(panel.read().measured, null)
    assert.equal(panel.submit(), undefined)
    panel.connect(true)
    assert.equal(panel.read().status, 'rejected')
    assert.equal(panel.read().draft, policy === 'keep draft' ? 35 : null)
    assert.equal(panel.read().submitted, 32.5)
    assert.equal(panel.read().measured, 32.5)
    assert.equal(panel.sent.length, 1)
  }
})

test('an unavailable receipt stays unknown after reconnect, even if access returns', () => {
  const panel = station()
  const a = { name: 'A', measured: 30 }
  panel.open(a)
  panel.edit(24)
  const ticket = panel.submit()
  panel.connect(false)
  panel.close()
  panel.results.delete(ticket)
  panel.open(a)
  panel.grant(false)
  panel.connect(true)
  assert.deepEqual(panel.read(), { status: 'restricted' })
  panel.grant(true)
  assert.equal(panel.read().status, 'unknown')
  assert.equal(panel.submit(), undefined)
  assert.equal(panel.sent.length, 1)
  panel.results.set(ticket, 'completed')
  assert.equal(panel.read().status, 'completed')
  assert.equal(panel.read().measured, 30)
})

test('all 24 possible orders of independent changes during absence give the same reopened account', () => {
  function orders(items) {
    return items.length ? items.flatMap(x => orders(items.filter(y => x !== y)).map(xs => [x, ...xs])) : [[]]
  }
  const histories = orders(['feedback', 'measurement', 'loss', 'other panel'])
  assert.equal(histories.length, 24)
  for (const history of histories) {
    const panel = station()
    const a = { name: 'A', measured: 20 }
    panel.open(a)
    panel.edit(25)
    const ticket = panel.submit()
    panel.edit(27)
    panel.close()
    const tasks = {
      feedback() { panel.results.set(ticket, 'completed') },
      measurement() { a.measured = 23 },
      loss() { panel.connect(false) },
      'other panel'() { panel.open({ name: 'B' }); panel.edit(19); panel.close() },
    }
    for (const key of history) tasks[key]()
    panel.connect(true)
    panel.open(a)
    assert.deepEqual(panel.read(), {
      target: 'A', measured: 23, draft: 27, submitted: 25, status: 'completed', canSend: true,
    })
    assert.deepEqual(panel.sent, [ticket])
    panel.retire(a)
    panel.open({ name: 'A', measured: 23 })
    panel.results.set(ticket, 'old evidence')
    assert.deepEqual(panel.read(), {
      target: 'A', measured: 23, draft: null, submitted: undefined, status: 'none', canSend: false,
    })
  }
})
