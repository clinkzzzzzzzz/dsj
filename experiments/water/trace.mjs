// One-second measurements. null denotes a lost signal, independently for each channel.
// Reversible transfer skids. The three measured branch rates sum to the delivery rate.
export const readings = {
  A: [76, 83, 94, 42, 0, null, 0, -46, -80, -52, 0, 55],
  B: [42, 52, 48, 62, 55, 48, 50, 38, 42, 60, 61, 54],
  C: [0, 0, 0, 0, 32, 60, 85, 96, 84, 78, 42, 0],
  openA: [1, 1, 1, 1, 0, null, 0, 1, 1, 1, 0, 1],
  openB: Array(12).fill(1),
  openC: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0],
  shaftA: [1230, 1380, 1530, 810, 0, null, 0, -790, -1200, -890, 0, 900],
  shaftB: [890, 970, 920, 1100, 1010, 890, 960, 730, 790, 1090, 1100, 970],
  shaftC: [0, 0, 0, 0, 600, 1150, 1390, 1510, 1380, 1280, 740, 0],
  pressureA: [0.38, 0.44, 0.49, 0.32, 0.28, 0.27, 0.34, 0.3, 0.42, null, 0, 0.42],
  pressureB: [0.52, 0.64, 0.66, 0.56, 0.48, 0.4, 0.43, 0.46, 0.44, 0.41, 0.42, 0.48],
  pressureC: [0.25, 0.25, 0.25, 0.26, 0.31, 0.35, 0.41, 0.46, 0.4, 0.38, 0.34, 0.27],
  alarmB: [false, true, true, false, false, false, false, false, false, false, false, false],
  intake: [68, 72, 74, 77, 76, 74, 71, 70, 66, 63, 62, 65],
  storage: [42, 48, 53, 54, 56, 59, 55, 54, null, 54, 49, 44],
  openBypass: [1, 1, 1, 1, 1, 0, 1, 1, 1, null, 0, 1],
  bypass: [12, 14, 18, 10, 0, 0, 0, -10, -16, -10, 0, 8],
}
readings.delivery = readings.A.map((q, i) => (q === null ? null : q + readings.B[i] + readings.C[i]))
export const period = readings.A.length
export function work() {
  return {
    pumps: ['A', 'B', 'C'].map((tag, i) => ({
      id: 'P-10' + (i + 1),
      tag,
      x: 610,
      y: 282 + 188 * i,
      scale: 1,
      bind: tag,
    })),
    // Editable return bend and its right-hand connection to the reservoir.
    tangent: [1240, 780],
    end: [1402, 585],
    tint: '#13845f',
    gain: 1,
    outletY: 1.13,
    // Extra source content outside the visual controls, intentionally preserved.
    annotation: { text: '回流 / FT-02', note: 'calibration pending' },
  }
}
// Exact integral of held samples. A discontinuity never invents travel during a gap.
// Random access lets renderers, screenshots and the interactive scrubber agree.
export function channel(key, t) {
  const series = readings[key]
  const i = Math.floor(t),
    k = i % period
  const value = series[k]
  let integral = Math.floor(i / period) * series.reduce((a, b) => a + (b ?? 0), 0)
  for (let j = 0; j < k; j++) if (series[j] !== null) integral += series[j]
  if (value !== null) integral += (t - i) * value
  return { key, value, quality: value === null ? 'lost' : 'good', sample: i, integral }
}
function level(key, t) {
  const m = channel(key, t),
    next = channel(key, Math.floor(t) + 1)
  // Offline tween only. Never anticipate a recovery or tween across a gap.
  return {
    ...m,
    fill: m.value == null || next.value == null ? m.value : m.value + (next.value - m.value) * (t - m.sample),
  }
}
export function visual(w, t) {
  const pumps = w.pumps.map((p) => {
    const flow = channel(p.bind, t),
      shaft = channel('shaft' + p.tag, t)
    const pressure = channel('pressure' + p.tag, t).value
    const alarm = p.tag === 'B' && channel('alarmB', t).value
    const missing = flow.value === null
    return {
      ...p,
      flow,
      shaft,
      pressure,
      alarm,
      missing,
      open: channel('open' + p.tag, t).value,
      // Deliberately slowed shaft indication. Signed RPM, independent of flow.
      angle: (shaft.integral * Math.PI) / 1800,
      travel: flow.integral * 1.2,
      ink: missing ? '#a0732d' : flow.value < 0 ? '#2474aa' : flow.value === 0 ? '#83948f' : w.tint,
      state: missing ? '流量中断' : flow.value < 0 ? '反向' : flow.value === 0 ? '零流量' : '正向',
      rotor:
        shaft.value === null
          ? '#ae7421'
          : shaft.value === 0
            ? '#83948f'
            : shaft.value < 0
              ? '#2474aa'
              : w.tint,
    }
  })
  // Delivery is derived from the fixed site meters. A user may point a branch display
  // at another meter without silently changing the plant total.
  const delivery = channel('delivery', t)
  return {
    t,
    pumps,
    total: delivery.value,
    travel: delivery.integral * 0.7,
    intake: level('intake', t),
    storage: level('storage', t),
    bypass: channel('bypass', t),
    bypassOpen: channel('openBypass', t).value,
  }
}
