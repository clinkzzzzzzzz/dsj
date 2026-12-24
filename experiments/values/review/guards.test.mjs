import assert from 'node:assert/strict'
import test from 'node:test'

// A label can follow a pipe end or stand alone. The end can also follow the label.
// Index 0 or 1 selects a mode. A set bit means "read the other coordinate".
const choices = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
]
function cycle(label, end, i, j) {
  const active = new Set()
  function read(key) {
    if (active.has(key)) throw Error('cycle')
    active.add(key)
    const value = key === 'label' ? (label[i] ? read('end') + 10 : 120) : end[j] ? read('label') - 10 : 100
    active.delete(key)
    return value
  }
  try {
    read('label')
    read('end')
    return false
  } catch (e) {
    if (e.message !== 'cycle') throw e
    return true
  }
}

test('a shared stable selector can rule out cycles that independent selectors allow', () => {
  let possible = 0,
    shared = 0,
    independent = 0,
    missed = 0
  for (const label of choices)
    for (const end of choices) {
      const union = label.some(Boolean) && end.some(Boolean)
      const sharedMode = [0, 1].some((i) => cycle(label, end, i, i))
      const separateModes = [0, 1].some((i) => [0, 1].some((j) => cycle(label, end, i, j)))
      assert.equal(
        sharedMode,
        label.some((usesEnd, i) => usesEnd && end[i]),
      )
      assert.equal(separateModes, union)
      if (union) possible++
      if (sharedMode) shared++
      if (separateModes) independent++
      if (sharedMode && !cycle(label, end, 0, 0)) missed++
    }
  assert.deepEqual(
    { possible, shared, independent, missed },
    { possible: 9, shared: 7, independent: 9, missed: 3 },
  )
  // One simultaneous display update from mode 0 to 1, observed on opposite sides of publication.
  assert.equal(cycle([false, true], [true, false], 1, 0), true)
})

test('a guard can depend on the result that it is supposed to protect', () => {
  // x = (x > 0) ? -1 : 1. Neither branch contains a reference. Neither result is consistent.
  const candidates = [-1, 1]
  assert.deepEqual(
    candidates.filter((x) => x === (x > 0 ? -1 : 1)),
    [],
  )
  // For x = (x > 0) ? 1 : -1, either would be consistent. An initial guess would choose a meaning.
  assert.deepEqual(
    candidates.filter((x) => x === (x > 0 ? 1 : -1)),
    candidates,
  )
})

test('an equation and a sequence of updates can have identical apparent self-reads', () => {
  // w = 2w - 20 has one solution. Repeated assignment diverges from 21.
  const layout = (w) => 2 * w - 20
  assert.equal(layout(20), 20)
  assert.equal(Array.from({ length: 10 }).reduce(layout, 21), 1044)
  // A previous committed value turns the very same expression into a different question.
  const transitions = [20, 21].map((initial) => [initial, layout(initial), layout(layout(initial))])
  assert.deepEqual(transitions, [
    [20, 20, 20],
    [21, 22, 24],
  ])
})
