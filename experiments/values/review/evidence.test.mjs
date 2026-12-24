import assert from 'node:assert/strict'
import test from 'node:test'

// Fixed-width lists of contributing source IDs. Measure the typed arrays only.
// Each display has a private group of meters. Every group also reads site meter 0.
const count = 4096,
  width = 32
function compare(depth, changeAtEachLevel) {
  // Either copy each vector or reference a previously known group at each level.
  // Sharing is known from transparent forwarding. No lookup table or deduplication is measured.
  const groups = changeAtEachLevel ? depth * count : count
  const copies = new Uint32Array(count * depth * width)
  const lists = new Uint32Array(groups * width)
  const indexes = new Uint32Array(count * depth)
  for (let group = 0; group < groups; group++) {
    for (let k = 1; k < width; k++) lists[group * width + k] = group * width + k
  }
  for (let i = 0; i < indexes.length; i++) {
    const group = changeAtEachLevel ? i : i % count
    indexes[i] = group
    copies.set(lists.subarray(group * width, (group + 1) * width), i * width)
  }
  // Recover every ID for each display and each boundary, including shared meter 0.
  for (let i = 0; i < copies.length; i++) {
    const row = Math.floor(i / width)
    assert.equal(copies[i], lists[indexes[row] * width + (i % width)])
  }
  return [copies.byteLength / 1024, (lists.byteLength + indexes.byteLength) / 1024]
}

test('sharing source lists pays only when evidence is actually shared', () => {
  assert.deepEqual(compare(1, false), [512, 528])
  assert.deepEqual(compare(12, false), [6144, 704])
  assert.deepEqual(compare(12, true), [6144, 6336])
})

test('a change to quality alone can have one dependent or 4,096', () => {
  const invalid = new Uint8Array(count * width)
  function affected() {
    let result = 0
    for (let i = 0; i < count; i++) {
      const own = invalid.subarray(i * width + 1, (i + 1) * width)
      if (invalid[0] || own.includes(1)) result++
    }
    return result
  }
  assert.equal(affected(), 0)
  invalid[1] = 1
  assert.equal(affected(), 1)
  invalid[1] = 0
  invalid[0] = 1
  assert.equal(affected(), 4096)
})

test('a sufficient summary for validity cannot explain which inputs failed', () => {
  const inputs = [
    { id: 'inlet', t: 94, good: false },
    { id: 'outlet', t: 99, good: false },
    { id: 'mass', t: 100, good: true },
  ]
  const summarize = (readings) => ({
    good: readings.every((r) => r.good),
    first: Math.min(...readings.map((r) => r.t)),
    last: Math.max(...readings.map((r) => r.t)),
  })
  const explain = (readings) => readings.filter((r) => !r.good).map((r) => r.id)
  const rendered = structuredClone(inputs)
  inputs[0].good = true
  assert.deepEqual(summarize(inputs), summarize(rendered))
  assert.deepEqual(explain(rendered), ['inlet', 'outlet'])
  assert.deepEqual(explain(inputs), ['outlet'])
  // A sealed component can publish the summary alone. Re-reading a newer source cannot fill that gap.
})
