// Recompute every per-run summary from the archived observations.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const folder = process.argv[2] ?? '../../docs/research/water'
const read = (name) => readFileSync(folder + '/' + name, 'utf8')
const json = (name) => JSON.parse(read(name + '.json'))
function summary(list) {
  if (!list.length) return null
  list.sort((a, b) => a - b)
  return [list.length, ...[0.5, 0.95, 1].map((p) => list[Math.ceil(list.length * p) - 1])]
}
for (const profile of ['vulkan', 'vulkan-runs', 'default']) {
  const { runs, lifetime, latency } = json(profile)
  const rows = read(profile + '.csv')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.split(','))
  const count = profile === 'default' ? 36 : 90
  assert.equal(runs.length, { vulkan: 34, 'vulkan-runs': 12, default: 4 }[profile])
  assert.equal(rows.length, runs.length * count)
  for (const r of runs) {
    const samples = rows.filter(
      ([pass, mode, load]) => +pass === r.pass && mode === r.mode && load === r.load,
    )
    assert.equal(samples.length, count)
    samples.forEach((s, i) => assert.equal(+s[3], i))
    const callback = samples.map((s) => +s[5])
    assert.equal(r.long, callback.filter((x) => x > 33.5).length)
    assert.deepEqual(r.callback, summary(callback))
    assert.deepEqual(r.sync, summary(samples.filter((s) => +s[4]).map((s) => +s[6])))
    assert.deepEqual(r.gpu, summary(samples.filter((s) => s[7] !== '').map((s) => +s[7])))
  }
  for (const v of Object.values(lifetime)) {
    assert.equal(v.cycles.length, 6)
    assert.ok(v.cycles.every((r) => r.diff === 0))
    if ('withdrawn' in v) assert.ok(v.withdrawn && v.afterLoss === 0)
  }
  for (const v of Object.values(latency)) {
    assert.ok(v.separation > 0 && v.data.every(([, diff]) => diff === 0))
  }
  console.log(profile, runs.length, 'runs,', rows.length, 'observations')
}
const rotor = json('rotor')
assert.equal(rotor.length, 8)
assert.ok(
  rotor.every((r) => r.samples.length === 6 && r.samples.every((s) => s.expected) && !r.errors.length),
)
const shots = json('captures')
for (const m of ['canvas', 'three', 'kit']) assert.equal(shots[m].rotorPixels[1], 0)
console.log('Archive checks passed')
