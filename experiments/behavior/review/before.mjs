// Control from a5343cb. Retained to reproduce the mixed selection.
export function inspection() {
  let selected = null
  const readers = new Map()
  function add(name, load) {
    if (readers.has(name)) throw Error('occupied annotation')
    const cell = { load, value: 'inactive', run: 0 }
    readers.set(name, cell)
    return () => {
      if (readers.get(name) === cell) readers.delete(name)
    }
  }
  function select(pump) {
    selected = pump
    for (const [name, cell] of readers) {
      const run = ++cell.run
      cell.value = 'loading'
      cell.load(pump, (result) => {
        if (readers.get(name) === cell && cell.run === run) cell.value = result
      })
    }
  }
  function read() {
    return { selected, annotations: Object.fromEntries([...readers].map(([k, v]) => [k, v.value])) }
  }
  return { add, select, read }
}
