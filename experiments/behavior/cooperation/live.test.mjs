import assert from 'node:assert/strict'
import test from 'node:test'
import bench from './rules.js'

// A drawing exposes one additive offset in screen units. The scene holds the
// selection. Only a simulated hit can change it. Other histories have their own
// clocks. All timing choices here are examples, including advancement on loss.
function drawing() {
  const offsets = new Map(), issues = []
  let time = 0, selected = null
  function advance(to) {
    assert.ok(to >= time)
    for (const part of offsets.values()) {
      if (!part.paused && !part.finished) part.age += to - time
    }
    time = to
  }
  function install(name, revision, at, { frame = 'screen', replace, carry = false } = {}) {
    const old = offsets.get(name)
    if (frame !== 'screen' || old !== replace) throw Error('incompatible attachment')
    const part = {
      name, revision, at, age: carry ? old.age : 0, authorized: true,
      paused: false, suppressed: false, available: true, finished: false,
      finish() {
        if (offsets.get(name) !== part || !part.authorized || part.finished) {
          issues.push([time, name, revision, 'obsolete finish'])
          return
        }
        part.finished = true
      },
      remove() {
        if (offsets.get(name) === part) offsets.delete(name)
      },
    }
    offsets.set(name, part)
    return part
  }
  function read(visible = true) {
    let x = time // parent travels one unit per second
    const terms = []
    for (const part of offsets.values()) {
      let reason, value
      if (part.finished) reason = 'completed'
      else if (!part.authorized) reason = 'revoked'
      else if (!part.available) reason = 'unavailable'
      else if (part.suppressed) reason = 'suppressed'
      else {
        try {
          value = part.at(part.age)
          x += value
          reason = part.paused ? 'paused' : 'active'
        } catch {
          reason = 'failed'
        }
      }
      terms.push({ name: part.name, revision: part.revision, age: part.age, value, reason })
    }
    return { x, terms, painted: visible ? x : null }
  }
  function press(pointer, surface) {
    const pose = read()
    const center = surface === 'displayed' ? pose.x : time
    if (Math.abs(pointer - center) <= 0.5) selected = { at: time, pointer, center, terms: pose.terms }
  }
  return { advance, install, read, press, issues, selection: () => selected }
}

// Accelerate a separate rotor, then interrupt during a fault. A new reading
// can recover it. The sampled rotor has no read of position or selection.
const conditions = [[0, 'on', 'off'], [2.5, 'on', 'on'], [3, '?', '?'], [4, 'on', 'off']]
const rotor = [
  ['*', 'on', 'travel', 'set', 0], ['*', '?', 'travel', 'unknown'],
  ['on', 'off', 'travel', 'approach', 1, 2],
  ['off', 'off', 'travel', 'approach', 0, 1], ['?', 'off', 'travel', 'unknown'],
]
function station() {
  const scene = drawing()
  scene.install('east/pump/vibration', 1, age => age >= 2.5 && age < 3 ? Math.sin(8 * age) : 0)
  return {
    ...scene,
    inspect(time) {
      scene.advance(time)
      const { terms, x } = scene.read()
      const angle = bench.sample(rotor, conditions, time, 'travel').area * 360
      return { x, vibration: terms[0], angle }
    },
  }
}

test('change a running offset · advancing, hidden, suppressed, frozen, unavailable, failed and revoked', () => {
  const scene = drawing()
  const mark = scene.install('contractor/mark', 1, age => {
    if (age === 6) throw Error('no sample')
    return age * 2
  })
  const observe = (time, visible = true) => {
    scene.advance(time)
    const { x, painted, terms: [term] } = scene.read(visible)
    return [term.reason, term.age, x, painted]
  }
  assert.deepEqual(observe(1, false), ['active', 1, 3, null])
  mark.suppressed = true
  assert.deepEqual(observe(2), ['suppressed', 2, 2, 2])
  mark.suppressed = false
  assert.deepEqual(observe(3), ['active', 3, 9, 9])
  mark.paused = true
  assert.deepEqual(observe(4), ['paused', 3, 10, 10])
  mark.paused = false
  mark.available = false
  assert.deepEqual(observe(5), ['unavailable', 4, 5, 5])
  mark.available = true
  assert.deepEqual(observe(6), ['active', 5, 16, 16])
  assert.deepEqual(observe(7), ['failed', 6, 7, 7])
  assert.deepEqual(observe(8), ['active', 7, 22, 22])
  mark.authorized = false
  mark.finish()
  assert.deepEqual(observe(9), ['revoked', 8, 9, 9])
  assert.equal(scene.issues.length, 1)
  mark.remove()
  assert.deepEqual(scene.read().terms, [])
})

test('selective replacement · phase can survive without passing authority to yesterday’s completion', () => {
  const scene = station()
  const first = scene.install('preview', 1, age => 2 * age)
  scene.advance(1)
  assert.throws(() => scene.install('preview', 2, () => 9, { replace: first, frame: 'local' }))
  assert.equal(scene.read().x, 3)
  const second = scene.install('preview', 2, age => 3 * age, { replace: first, carry: true })
  scene.advance(1.5)
  first.finish()
  first.remove()
  assert.equal(scene.read().x, 6)
  assert.deepEqual(scene.issues, [[1.5, 'preview', 1, 'obsolete finish']])
  const third = scene.install('preview', 3, age => 3 * age, { replace: second })
  assert.equal(scene.read().x, 1.5)
  scene.advance(2)
  assert.equal(scene.read().x, 3.5)
  third.finish()
  assert.equal(scene.read().x, 2)
  assert.equal(scene.read().terms.at(-1).reason, 'completed')
})

test('paired runs · unaffected vibration and rotor histories across 256 live edit sequences', () => {
  const reference = station()
  const samples = Array.from({ length: 25 }, (_, i) => reference.inspect(i / 4))
  for (let path = 0; path < 256; path++) {
    const scene = station()
    let part = scene.install('extra', 1, age => age)
    let edits = path
    for (let i = 0; i < samples.length; i++) {
      scene.advance(i / 4)
      if ([4, 8, 11, 16].includes(i)) {
        switch (edits % 4) {
          case 0: part.paused = !part.paused; break
          case 1: part.suppressed = !part.suppressed; break
          case 2: part = scene.install('extra', part.revision + 1, age => -age, { replace: part }); break
          case 3:
            part.remove()
            part = scene.install('extra', part.revision + 1, age => 2 * age)
            break
        }
        edits = Math.floor(edits / 4)
      }
      if (i === 20) part.remove()
      const { vibration, angle, x } = scene.inspect(i / 4)
      assert.deepEqual(vibration, samples[i].vibration)
      assert.equal(angle, samples[i].angle)
      if (i >= 20) assert.equal(x, samples[i].x)
    }
  }
})

test('removing the extension restores the pose but cannot erase a hit through the changed geometry', () => {
  function trial(attach, surface) {
    const pump = station()
    pump.advance(1)
    const preview = attach && pump.install('survey/shift', 3, age => 2 * age)
    pump.advance(2)
    pump.press(4, surface)
    pump.advance(2.25)
    if (preview) preview.remove()
    return { final: pump.inspect(5), selection: pump.selection() }
  }
  const without = trial(false, 'displayed')
  const withHit = trial(true, 'displayed')
  assert.deepEqual(withHit.final, without.final)
  assert.equal(without.selection, null)
  assert.deepEqual(withHit.selection.terms.at(-1), {
    name: 'survey/shift', revision: 3, age: 1, value: 2, reason: 'active',
  })
  assert.equal(withHit.selection.center, 4)
  assert.deepEqual(trial(true, 'base'), without)
})

// Two reserved spaces for badges. Each user requires its own half-second
// interval to remain visible. Compare keeping elapsed time with restarting.
// All boundaries are multiples of 0.5 s. Check a full 30 s common period.
function overflows(period, carry, members = ['A', 'B', 'C']) {
  const conflicts = []
  for (let t = 0; t < 37; t += 0.5) {
    const asking = {
      A: t % 2 < 0.5,
      B: t >= 1 && (t - 1) % 3 < 0.5,
      C: t >= 1 && (t < 7 ? (t - 1) % 6 : (t - (carry ? 1 : 7)) % period) < 0.5,
    }
    if (members.filter(member => asking[member]).length > 2) conflicts.push(t)
  }
  return conflicts
}

test('one same-interface upgrade · all pairs fit, three collide well after adoption', () => {
  assert.deepEqual(overflows(6, true), [])
  for (const pair of [['A', 'B'], ['B', 'C'], ['A', 'C']]) {
    assert.deepEqual(overflows(5, true, pair), [])
  }
  assert.deepEqual(overflows(5, true), [16])
  assert.deepEqual(overflows(5, false), [22])
})
