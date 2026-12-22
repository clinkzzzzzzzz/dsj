// Uniform-depth, fully expanded drawings. Compare two reverse indexes on the
// same flat paint data. Local keys start at 1 and survive reversing source order.
import assert from 'node:assert/strict'

function trial(name, model, count, depth, dynamic) {
  const leaf = (key, x) => {
    const rect = { x, y: 0, w: 1, h: 1, ink: 0xcccccc, input: dynamic ? key - 1 : null }
    return model === 'A' ? { key, type: 'Rectangle', args: rect } : { key, draw: rect }
  }
  // A row of unique placements or two uses of the same subtree per level.
  // Traversal order is deliberately different from key order.
  function row(level) {
    if (level === 1) {
      const width = depth === 1 ? count : 2
      return Array.from({ length: width }, (_, i) => leaf(i + 1, i)).reverse()
    }
    const children = row(level - 1)
    return [2, 1].map((key) => ({ key, use: children, x: (key - 1) * 2 ** (level - 1) }))
  }
  const source = row(depth)
  const bounds = new Float32Array(count * 4)
  const ink = new Uint32Array(count)
  const consumers = new Uint32Array(dynamic ? count : 0) // one mark per independent input
  const paths = new Uint32Array(count * depth)
  const nodes = new Uint32Array(2 * (depth === 1 ? count : 2 * count - 2))
  const hits = new Uint32Array(count)
  let drawn = 0,
    visited = 0
  function emit(items, offset, parent, prefix) {
    for (const item of items) {
      const node = ++visited,
        path = [...prefix, item.key]
      nodes.set([parent, item.key], (node - 1) * 2)
      if (item.use) {
        emit(item.use, offset + item.x, node, path)
        continue
      }
      const rect = model === 'A' ? item.args : item.draw
      const slot = drawn++
      bounds.set([offset + rect.x, rect.y, rect.w, rect.h], slot * 4)
      ink[slot] = rect.ink
      if (rect.input !== null) consumers[rect.input] = slot
      paths.set(path, slot * depth)
      hits[slot] = node
    }
  }
  emit(source, 0, 0, [])
  assert.equal(drawn, count)
  assert.equal(visited * 2, nodes.length)
  for (const [slot, hit] of hits.entries()) {
    const path = []
    for (let n = hit; n; n = nodes[2 * n - 2]) path.unshift(nodes[2 * n - 1])
    assert.deepEqual(path, Array.from(paths.subarray(slot * depth, (slot + 1) * depth)))
    // Independently locate this mark in the original source, including repeated local IDs.
    let items = source,
      x = 0
    for (const key of path) {
      const item = items[items.length - key]
      assert.equal(item.key, key)
      x += item.use ? item.x : (item.args ?? item.draw).x
      items = item.use
    }
    assert.equal(items, undefined)
    assert.equal(bounds[slot * 4], x)
    assert.equal(x, count - slot - 1)
  }
  if (dynamic) {
    const dirty = new Set([0, 1, 17, 100, 805, 2026, 4095])
    for (const input of dirty) ink[consumers[input]] = 0xff0000
    for (let i = 0; i < count; i++) assert.equal(ink[i], dirty.has(count - i - 1) ? 0xff0000 : 0xcccccc)
  }
  const bytes = [
    bounds.byteLength + ink.byteLength,
    consumers.byteLength,
    paths.byteLength,
    nodes.byteLength + hits.byteLength,
  ]
  console.log(model, name, ...bytes)
  return { bounds, ink, consumers, paths, nodes, hits }
}

console.log('model case paint consumers full-paths parent-links+hits (bytes)')
for (const [name, count, depth, dynamic] of [
  ['one', 1, 1, false],
  ['static', 10000, 1, false],
  ['indicators', 4096, 1, true],
  ['binary', 4096, 12, false],
]) {
  assert.deepEqual(trial(name, 'A', count, depth, dynamic), trial(name, 'B', count, depth, dynamic))
}
