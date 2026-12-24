import assert from 'node:assert/strict'
import test from 'node:test'
import { readings } from '../../water/trace.mjs'

// A project requirement, not information supplied by the historical water fixture.
// Display A's measured pressure relative to ambient, in MPa.
const point = {
  channel: 'A',
  kind: 'reading',
  reference: 'ambient',
  unit: 'MPa',
  value: readings.pressureA[8],
}
const cases = [
  [point, 'accept'],
  [{ ...point, unit: 'kPa', value: 420 }, 'scale'],
  [{ ...point, reference: 'vacuum' }, 'wrong reference'],
  [{ ...point, kind: 'setpoint' }, 'wrong kind'],
  [{ ...point, channel: 'B' }, 'wrong channel'],
  [{ ...point, reference: undefined }, 'unverified'],
  [{ ...point, unit: undefined }, 'unverified'],
]
function associate(p) {
  if (!p.unit || !p.reference) return 'unverified'
  if (p.kind !== 'reading') return 'wrong kind'
  if (p.reference !== 'ambient') return 'wrong reference'
  if (p.channel !== 'A') return 'wrong channel'
  if (p.unit === 'MPa') return 'accept'
  if (p.unit === 'kPa') return 'scale'
  return 'unverified'
}

test('units alone do not establish what the point measures', () => {
  const matchingUnit = cases.filter(([p]) => p.unit === 'MPa')
  const pressure = cases.filter(([p]) => ['MPa', 'kPa'].includes(p.unit))
  assert.equal(matchingUnit.length, 5)
  assert.equal(pressure.length, 6)
  for (const [p, expected] of cases) {
    assert.equal(associate(p), expected)
    if (['accept', 'scale'].includes(expected))
      assert.equal(p.unit === 'kPa' ? p.value / 1000 : p.value, 0.42)
  }
  // Nothing in the number can reveal an incorrectly described source.
  const mislabeled = { ...point, value: readings.pressureB[10] }
  assert.deepEqual(mislabeled, point)
  assert.equal(associate(mislabeled), 'accept')
})
