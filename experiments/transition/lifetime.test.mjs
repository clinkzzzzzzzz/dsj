import test from 'node:test'
import assert from 'node:assert/strict'

// Candidate selection is local to one view. Only the newest explicit selection
// may replace the current one, even if the new attempt later fails.
function picker(guard, live = 'original') {
  let request
  return {
    begin(name) {
      const key = request = {}
      return success => {
        if (success && (!guard || request === key)) live = name
      }
    },
    get active() { return live },
  }
}

test('three pending candidates · newest intent and last completion differ with or without failure', () => {
  const orders = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']
  for (const failed of [false, true]) {
    const wrong = []
    for (const guard of [false, true]) for (const order of orders) {
      const view = picker(guard)
      const finish = Object.fromEntries([...'ABC'].map(name => [name, view.begin(name)]))
      for (const key of order) {
        finish[key](key !== 'C' || !failed)
        if (guard) assert.ok(['original', 'C'].includes(view.active))
      }
      if (view.active !== (failed ? 'original' : 'C')) wrong.push([guard, order])
    }
    assert.equal(wrong.length, failed ? 6 : 4)
    assert.ok(wrong.every(([guard]) => !guard))
  }
})

// A second, independent constraint. A host can deliver a first reading
// synchronously, throw on open or restrict the number of open subscriptions.
function feed(capacity) {
  const live = new Set(), history = []
  return {
    live, history,
    open(name, publish, fail) {
      if (live.size === capacity) throw Error('full')
      if (fail) throw Error('offline')
      const connection = { name, publish }
      live.add(connection)
      history.push(live.size)
      publish(name)
      return () => {
        live.delete(connection)
        publish('closing ' + name)
      }
    },
  }
}

function session(host, overlap) {
  let active
  const pictures = []
  function release() {
    const old = active
    active = undefined
    old?.stop()
  }
  function start(name, failure = -1) {
    const handles = [], values = []
    const candidate = { stop: () => handles.forEach(close => close()) }
    if (!overlap) release()
    try {
      for (let i = 0; i < 4; i++) {
        const receive = value => {
          values[i] = value
          if (active === candidate) pictures.push([...values])
        }
        handles.push(host.open(name + i, receive, failure === i))
      }
    } catch (error) {
      candidate.stop()
      return error.message
    }
    release()
    active = candidate
    pictures.push([...values])
    return 'ok'
  }
  return { pictures, start, release }
}

test('failing startup · observing the old view during acquisition has a resource cost', () => {
  for (const overlap of [true, false]) for (let fail = 0; fail < 4; fail++) {
    const host = feed(8), view = session(host, overlap)
    assert.equal(view.start('old'), 'ok')
    assert.equal(view.start('new', fail), 'offline')
    assert.equal(host.live.size, overlap ? 4 : 0)
    assert.deepEqual(view.pictures, [['old0', 'old1', 'old2', 'old3']])
    view.release()
    assert.equal(host.live.size, 0)
  }
})

test('a host limit can reject a compatible replacement while the old work is still open', () => {
  for (const capacity of [4, 8]) for (const overlap of [false, true]) {
    const host = feed(capacity), view = session(host, overlap)
    view.start('old')
    const old = [...host.live]
    const blocked = overlap && capacity === 4
    assert.equal(view.start('new'), blocked ? 'full' : 'ok')
    assert.equal(Math.max(...host.history), overlap && !blocked ? 8 : 4)
    if (!blocked) for (const connection of old) connection.publish('obsolete')
    assert.equal(view.pictures.length, blocked ? 1 : 2)
    assert.equal(view.pictures.at(-1)[0], blocked ? 'old0' : 'new0')
    view.release()
    assert.equal(host.live.size, 0)
  }
})
