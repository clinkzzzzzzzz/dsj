// One candidate for this local selection task. A selection made during notification
// proposes the next selection. The caller gives these trusted providers that right.
export function inspection(limit = 8) {
  const readers = new Map(), problems = []
  let selected = null, proposals, issuer
  function add(name, load) {
    if (readers.has(name)) throw Error('occupied annotation')
    const cell = { load, value: 'inactive' }
    readers.set(name, cell)
    return () => {
      if (readers.get(name) === cell) readers.delete(name)
    }
  }

  function notify(target) {
    selected = target
    const members = [...readers]
    const turn = Symbol(), ready = new Map()
    // Invalidate ALL earlier work before the first provider can call back.
    for (const [, cell] of members) {
      cell.value = 'loading'
      cell.complete = false
      cell.turn = turn
    }
    for (const [name, cell] of members) {
      if (readers.get(name) !== cell) continue
      const origin = { name, cell }
      const live = () => readers.get(name) === cell && cell.turn === turn && !cell.complete
      function done(value) {
        if (!live()) return
        cell.complete = true
        if (proposals) ready.set(cell, value)
        else cell.value = value
      }
      // Unlike the caller's unrestricted select, this permission expires with the lookup.
      function propose(next) {
        if (!live()) return
        if (proposals) proposals.push({ target: next, issuer: origin })
        else select(next)
      }
      issuer = origin
      try {
        cell.load(target, done, propose)
      } catch (error) {
        problems.push([target, name, error.message])
        issuer.failed = true
        cell.complete = true
        ready.set(cell, 'failed')
      }
      issuer = undefined
    }
    // A synchronous read in a provider sees the pending group, never a partially
    // published set of synchronous replies. A retired cell cannot publish by name.
    for (const [cell, value] of ready) cell.value = value
  }

  function select(target) {
    if (proposals) {
      proposals.push({ target, issuer })
      return
    }
    for (let i = 0; i < limit; i++) {
      proposals = []
      notify(target)
      const next = proposals
        .filter(({ issuer }) => !issuer.failed && readers.get(issuer.name) === issuer.cell)
        .map(({ target }) => target)
      proposals = undefined
      if (!next.length) return
      if (next.length > 1) {
        problems.push([target, 'competing selections', next.toSorted()])
        return
      }
      target = next[0]
    }
    problems.push(['chain stopped', limit, target])
  }

  function read() {
    return { selected, annotations: Object.fromEntries([...readers].map(([k, v]) => [k, v.value])) }
  }
  return { add, select, read, problems }
}
