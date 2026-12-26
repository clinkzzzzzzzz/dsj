// Closed exercise for one kind of response, shared by the offline page and Node tests.
// The two callers belong to different example projects.
const Find = (() => {
  const pump = { from: 'list.find', to: 'P-101.halo' }
  const valve = { from: 'map.locate', to: 'XV-04.underline' }

  function local() {
    return { ...pump, fade: { seconds: 2, repeat: 'restart', power: 1 } }
  }

  function checkSeconds(value) {
    if (!Number.isFinite(value) || value <= 0) throw Error('Use a positive duration in seconds.')
  }

  function release(caller) {
    if (!caller.fade) throw Error('Select a local fade first.')
    const edition = {
      name: 'Locate', revision: 1, trigger: 'event', result: 'intensity',
      requires: 'elapsed seconds and power fade v1',
      fade: structuredClone(caller.fade),
    }
    validate(edition)
    return edition
  }

  function validate(edition) {
    if (edition?.name !== 'Locate' || !Number.isSafeInteger(edition.revision) || edition.revision < 1)
      throw Error('Expected a numbered Locate revision.')
    if (edition.trigger !== 'event' || edition.result !== 'intensity')
      throw Error('This use needs event input and intensity output.')
    if (edition.requires !== 'elapsed seconds and power fade v1')
      throw Error('Required clock or fade capability unavailable.')
    if (!edition.fade || Object.keys(edition).some((k) => !['name', 'revision', 'trigger', 'result', 'requires', 'fade'].includes(k))
      || Object.keys(edition.fade).some((k) => !['seconds', 'repeat', 'power'].includes(k)))
      throw Error('Cannot carry this dependency. Resolve it before extraction or adoption.')
    const { seconds, repeat, power } = edition.fade
    checkSeconds(seconds)
    if (!['restart', 'ignore while active'].includes(repeat) || !Number.isFinite(power) || power <= 0)
      throw Error('Unknown repeat rule or invalid power.')
  }

  function adopt(caller, edition) {
    validate(edition)
    const { from, to, override } = caller
    return { from, to, edition: structuredClone(edition), ...(override === undefined ? {} : { override }) }
  }

  function duration(caller, seconds) {
    if (caller.fade || seconds !== undefined) checkSeconds(seconds)
    const next = structuredClone(caller)
    if (next.fade) next.fade.seconds = seconds
    else if (seconds === undefined) delete next.override
    else next.override = seconds
    return next
  }

  // Replay given ordered events at an elapsed time. No clock or callbacks in the release.
  function sample(caller, events, time) {
    const fade = caller.fade ?? caller.edition.fade
    const seconds = caller.override ?? fade.seconds
    let start
    for (const at of events) {
      if (at > time) break
      if (start === undefined || fade.repeat === 'restart' || at >= start + seconds) start = at
    }
    if (start === undefined || time >= start + seconds) return 0
    return (1 - (time - start) / seconds) ** fade.power
  }

  return { local, release, adopt, duration, sample, pump, valve }
})()

if (typeof module !== 'undefined') module.exports = Find
