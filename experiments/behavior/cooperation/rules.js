// Local arithmetic for an editing trial. Files also open directly in a browser.
// A row chooses two conditions, an output and a response, with optional arguments.
const bench = (() => {
  const states = ['on', 'off', '?']
  const outputs = ['travel', 'light']
  const actions = ['set', 'approach', 'pulse', 'unknown']
  const matches = (condition, observed) => condition === '*' || condition === observed

  function validate(rows) {
    if (!Array.isArray(rows)) throw Error('Expected a list of rows')
    rows.forEach((row, i) => {
      const invalid = () => { throw Error('Check conditions, output and arguments on row ' + (i + 1)) }
      if (!Array.isArray(row)) invalid()
      const [a, b, output, action, level, seconds] = row
      if (![a, b].every(c => states.includes(c) || c === '*') ||
          !outputs.includes(output) || !actions.includes(action)) invalid()
      const size = action === 'unknown' ? 4 : action === 'set' ? 5 : 6
      if (row.length !== size || (size >= 5 && !(Number.isFinite(level) && level >= 0 && level <= 1)) ||
          (size === 6 && !(Number.isFinite(seconds) && seconds >= 0.1 && seconds <= 60))) invalid()
    })
    return rows
  }

  function resolve(rows, output, a, b) {
    const ids = []
    rows.forEach(([x, y, dest], i) => {
      if (dest === output && matches(x, a) && matches(y, b)) ids.push(i + 1)
    })
    if (ids.length === 1) return { id: ids[0], command: rows[ids[0] - 1].slice(3) }
    if (!rows.some(row => row[2] === output)) return { id: null, command: ['set', 0] }
    const reason = ids.length ? 'overlap ' + ids.join(' + ') : 'no rule'
    return { problem: [output, a, b, reason].join(' · ') }
  }

  function check(rows) {
    validate(rows)
    const problems = []
    for (const out of outputs) for (const a of states) for (const b of states) {
      const { problem } = resolve(rows, out, a, b)
      if (problem) problems.push(problem)
    }
    return problems
  }

  // Approach takes 'seconds' to cross the full range. Integrate the ramp and
  // any remaining plateau, even when nobody asks for an intermediate frame.
  function step([action, target, seconds], previous, age, dt) {
    if (action === 'unknown') return { value: null, area: 0 }
    if (action === 'set') return { value: target, area: dt * target }
    if (action === 'pulse') {
      const high = t => Math.floor(t / seconds) * seconds / 2 + Math.min(t % seconds, seconds / 2)
      return {
        value: (age + dt) % seconds < seconds / 2 ? target : 0,
        area: target * (high(age + dt) - high(age)),
      }
    }
    const from = previous ?? 0
    const ramp = Math.min(dt, Math.abs(target - from) * seconds)
    const value = ramp < dt ? target : from + Math.sign(target - from) * ramp / seconds
    return { value, area: ramp * (from + value) / 2 + (dt - ramp) * target }
  }

  // Inputs are paired snapshots at increasing times, starting at zero.
  // Replay each output separately so an unfinished rule cannot hide its sibling.
  function sample(rows, snapshots, at, output) {
    validate(rows)
    let area = 0, value = 0, prior, since
    for (let i = 0; i < snapshots.length; i++) {
      const [time, a, b] = snapshots[i]
      if (time > at) break
      const rule = resolve(rows, output, a, b)
      if (rule.problem) return { problem: time + ' s · ' + rule.problem }
      if (prior !== rule.id) since = time
      prior = rule.id
      const end = Math.min(at, snapshots[i + 1]?.[0] ?? at)
      const result = step(rule.command, value, time - since, end - time)
      area += result.area
      value = result.value
    }
    return { id: prior, since, value, area }
  }
  return { states, outputs, actions, validate, check, sample }
})()
if (typeof module !== 'undefined') module.exports = bench
