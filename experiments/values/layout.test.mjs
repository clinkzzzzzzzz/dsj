import assert from 'node:assert/strict'
import test from 'node:test'

// Two local coordinates in one frame. The guard comes from outside these equations.
// Each row gives the rule for follow=false, then the rule for follow=true.
const label = [120, ['end', 10]]
const exclusive = { label, end: [['label', -10], 100] }
const latent = { label, end: [100, ['label', -10]] }

// Traverse both branches for a possible cycle or just one mode for actual evaluation.
function inspect(rules, follow) {
  function read(key, path = []) {
    if (path.includes(key)) throw Error([...path, key].join(' → '))
    const resolve = (arm) => {
      if (typeof arm === 'number') return arm
      const [ref, offset] = arm
      return read(ref, [...path, key]) + offset
    }
    if (follow === undefined) return rules[key].map(resolve)[0]
    return resolve(rules[key][Number(follow)])
  }
  return [read('label'), read('end')]
}

test('the union of reads cannot distinguish an impossible loop from a dormant one', () => {
  for (const rules of [exclusive, latent]) assert.throws(() => inspect(rules), /label → end → label/)
  assert.deepEqual(inspect(latent, false), [120, 100])
  assert.throws(() => inspect(latent, true), /label → end → label/)
  assert.throws(() => inspect({ label: [120, ['label', 1]], end: [100, 100] }), /label → label/)
  // Rewrite the exclusive pair around one independent driver. No circular references.
  const rewrite = {
    label: [
      ['driver', 10],
      ['driver', 10],
    ],
    end: [
      ['driver', 0],
      ['driver', 0],
    ],
    driver: [110, 100],
  }
  assert.doesNotThrow(() => inspect(rewrite))
  for (const follow of [true, false]) {
    assert.deepEqual(inspect(exclusive, follow), follow ? [110, 100] : [120, 110])
    assert.deepEqual(inspect(rewrite, follow), inspect(exclusive, follow))
  }
})
