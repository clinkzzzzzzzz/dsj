import { rect, oval, line, grad } from './drawing.mjs'

const paper = '#f8f8f1',
  dark = '#173e34',
  mid = '#516d63',
  edge = '#93a99f',
  pale = '#d6e1d9'
const mint = '#197c59',
  warn = '#bb4a24',
  white = '#ffffff',
  off = '#84948f',
  lost = '#96621b'
const steel = (x, y, u, v) => grad(x, y, u, v, '#96ada4', '#fcfdf8', '#d5e0d9', '#8ea79e')
export const returnPath = (w) =>
  `M${w.end.join(' ')}C${w.end[0]} 748 ${w.tangent.join(' ')} 1130 780L298 780Q195 780 195 680L195 565`

function pipe(d, path, rate, travel, tint, width = 20) {
  const ink = rate === null ? '#b79664' : rate === 0 ? off : rate < 0 ? '#32799d' : tint
  d.stroke(path, '#d8dfd5', width + 5)
  d.stroke(path, '#668278', width + 2)
  d.stroke(path, '#fcfcf6', width)
  d.stroke(path, rate === null ? '#f1e1c4' : rate === 0 ? '#d6ded9' : '#bce2d3', width - 5)
  if (rate !== null && rate !== 0) d.stroke(path, ink, width * 0.29, [14, 21, travel % 35])
  if (rate === null) d.stroke(path, ink, 2, [3, 9, 0])
}
function flange(d, x, y, a = 0) {
  d.at(x, y, 1, a, () => d.path(rect(-4, -17, 8, 34, 1.5), steel(0, -17, 0, 17), mid, 1.5))
}
function arrow(d, x, y, sign, color) {
  if (sign === 0 || sign === null) return
  d.at(x, y, 1, sign < 0 ? Math.PI : 0, () => {
    d.path('M-9 -9L9 0L-9 9L-5 0Z', color, paper, 1.6)
  })
}
function valve(d, x, y, tag, open) {
  const ink = open === null ? lost : open ? mint : off
  d.at(x, y, 1, 0, () => {
    const state = open === null ? '未知' : open === 0 ? '关' : '开'
    d.stroke(line(0, -12, 0, -27), mid, 5)
    d.path(rect(-17, -37, 34, 15, 4), ink, dark, 1.6)
    d.stroke(line(-12, -33, 12, -33), '#ffffff88', 2.4)
    for (const sign of [-1, 1]) {
      d.path(`M0 0L${sign * 23} -16L${sign * 23} 16Z`, open === 0 ? mid : paper, mid, 2.5)
      d.path(`M0 0L${sign * 17} -8L${sign * 17} 8Z`, ink)
    }
    d.path(oval(0, 0, 6), white, mid, 2)
    if (open !== null) d.stroke(open === 0 ? line(0, -3, 0, 3) : line(-3, 0, 3, 0), ink, 3)
    d.text(0, 45, tag + '  ' + state, 16, open === null ? lost : mid, 550, 'center')
  })
}
function gauge(d, x, y, p, t) {
  const ink = p.alarm ? warn : mid
  d.at(x, y, 1, 0, () => {
    d.stroke(line(0, 0, 0, -26), mid, 7)
    d.path(rect(-10, -23, 20, 10, 2), steel(-10, 0, 10, 0), mid)
    d.path(oval(0, -46, 31), steel(-24, -68, 25, -24), mid, 1.5)
    d.path(oval(0, -46, 26), white, ink, 1.6)
    for (let i = 0; i <= 12; i++) {
      const a = ((-210 + 20 * i) * Math.PI) / 180
      const c = Math.cos(a),
        s = Math.sin(a)
      const r = i % 3 === 0 ? 15 : 18
      d.stroke(line(c * r, -46 + s * r, c * 21, -46 + s * 21), i >= 10 ? warn : mid, i % 3 === 0 ? 2.5 : 1.4)
    }
    const available = Number.isFinite(p.pressure)
    if (available) {
      const a = ((-210 + 300 * p.pressure) * Math.PI) / 180
      d.stroke(line(0, -46, 17 * Math.cos(a), -46 + 17 * Math.sin(a)), ink, 3)
    }
    d.path(oval(0, -46, 4), ink)
    d.text(0, -31, 'PT', 10, mid, 700, 'center')
    d.path(rect(-57, 23, 114, 32, 8), p.alarm ? '#fce4d4' : '#e8eee7')
    d.text(0, 46, available ? p.pressure.toFixed(2) + ' MPa' : '— MPa', 18, available ? ink : lost, 650, 'center')
    if (p.alarm) {
      const r = 4 + 2 * Math.sin(6 * t)
      d.path(oval(39, -65, r + 5), '#bd46232d')
      d.path(oval(39, -65, r), ink)
      d.text(33, -39, '高压', 15, ink, 700)
    }
  })
}

export function pump(d, p, selected) {
  d.at(p.x, p.y, p.scale, 0, () => {
    if (selected) d.path(rect(-134, -89, 211, 176, 16), '#238d5f09', '#188159', 2, [5, 6, 0])
    const body = p.shaft.value === null ? '#8a7e66' : p.shaft.value === 0 ? '#7f948b' : '#3e8066'
    d.text(-123, -61, p.id, 21, dark, 750)
    d.path(oval(-32, -68, 5.5), p.ink)
    d.text(-19, -62, p.state, 16, p.missing ? lost : p.ink, 650)
    // Cast base, drive, cooling fins, coupling, volute, mounting bolts and rotor.
    d.path(oval(-34, 46, 101, 7), '#163b2f14')
    d.path('M-111 43L-101 17L16 18L35 44Z', body, dark, 2)
    d.path(rect(-125, 40, 174, 8, 2), steel(-40, 39, -40, 51), mid, 1.4)
    d.path(rect(-128, -19, 23, 38, 6), steel(0, -20, 0, 20), mid, 1.6)
    d.path(rect(-118, -29, 85, 58, 12), grad(0, -30, 0, 30, '#a0bdae', body, '#285446'), dark, 2)
    for (let i = -17; i <= 19; i += 9) {
      d.stroke(line(-110, i, -57, i), '#153f36', 3.5)
      d.stroke(line(-110, i - 2, -57, i - 2), '#d7f2e3a1', 2)
    }
    d.path(rect(-103, -38, 38, 12, 3), body, dark, 1.6)
    d.path(rect(-55, -33, 18, 66, 3), steel(0, -33, 0, 33), mid, 2)
    d.path('M1 -46Q30 -46 39 -22L53 -18L53 18L35 22Q21 45 -2 44C-63 41 -57 -47 1 -46Z', body, dark, 2)
    flange(d, 53, 0)
    d.path(oval(0, 0, 42), steel(-21, -40, 21, 40), dark, 2)
    d.path(oval(0, 0, 34), grad(0, -32, 0, 32, '#e3eee7', white), mid, 2)
    for (let i = 0; i < 8; i++)
      d.path(oval(38 * Math.cos((i * Math.PI) / 4), 38 * Math.sin((i * Math.PI) / 4), 1.9), mid)
    d.face(p.id, p.rotor, p.angle)
    d.path(oval(0, 0, 5), steel(-6, -7, 6, 7), dark, 1.5)
    d.path(oval(0, 0, 3), dark)
    d.text(
      -120,
      73,
      p.shaft.value === null ? '转速中断' : p.shaft.value + ' rpm',
      16,
      p.shaft.value === null ? lost : mid,
      550,
    )
    d.text(59, 73, p.flow.value === null ? '— m³/h' : p.flow.value + ' m³/h', 16, dark, 650, 'right')
  })
}

function tank(d, x, vessel, level, t) {
  const raw = vessel === 1
  const hue = raw ? '#217e63' : '#1e797d'
  const body = raw
    ? 'M-110 310L110 310L110 524Q110 543 89 554L34 589L-34 589L-89 554Q-110 543 -110 524Z'
    : 'M-105 349C-105 276 105 276 105 349L105 542C105 630 -105 630 -105 542Z'
  d.at(x, 0, 1, 0, () => {
    d.path(oval(0, 620, 127, 12), '#153e3013')
    for (const i of [-1, 1]) {
      d.path(rect(i * 76 - 10, 505, 20, 109, 2), steel(i * 76 - 9, 0, i * 76 + 10, 0), mid, 1.6)
      d.path(rect(i * 76 - 20, 610, 40, 9, 2), mid)
    }
    d.path(body, steel(-110, 0, 115, 0), mid, 3)
    d.path(body, '#fffffa99')
    d.clip(body, () => {
      if (level.fill !== null) {
        const y = 590 - level.fill * 2.76
        const b = 8 * Math.sin(t * 2.4),
          c = 9 * Math.cos(t * 2)
        const wave = (k, o) =>
          `M-135 ${y + o}C-58 ${y + k} -36 ${y - k} 10 ${y + o}C66 ${y + k} 87 ${y - k} 130 ${y + o}`
        d.path(wave(c, 0) + 'L135 645L-135 645Z', raw ? '#a5debe' : '#a4dee1')
        d.path(
          wave(b, 6) + 'L135 645L-135 645Z',
          grad(
            0,
            y,
            0,
            608,
            ...(raw ? ['#72c6a5', '#309975', '#14725c'] : ['#74c8c7', '#399c9b', '#20747a']),
          ),
        )
        d.stroke(wave(b, 6), '#e0fff0', 2.6)
        for (let i = 0; i < 20; i++) {
          const h = 605 - ((i * 43 + t * (6 + (i % 4))) % 260)
          if (h > y + 17) d.path(oval(((i * 71) % 153) - 65, h, 1 + (i % 4)), '#ffffff40')
        }
      } else {
        for (let i = -400; i < 300; i += 20) d.stroke(line(i, 620, i + 300, 320), '#c4a36d66', 5)
        d.path(rect(-59, 417, 118, 41, 6), '#fff5da')
        d.text(0, 445, '液位中断', 20, lost, 650, 'center')
      }
      d.path(rect(-89, 309, 18, 293, 9), '#ffffff42')
      d.path(rect(72, 300, 45, 304, 4), '#10392f17')
      d.stroke(line(-98, 310, -98, 593), '#ffffff77', 3)
    })
    d.stroke(body, mid, 3)
    if (raw) {
      d.path(rect(-120, 297, 240, 21, 6), steel(0, 296, 0, 319), mid, 2)
      d.path(rect(-40, 286, 80, 11, 4), steel(0, 284, 0, 300), mid, 1.8)
      d.path(rect(-39, 581, 78, 14, 3), steel(-40, 0, 40, 0), mid, 1.8)
    } else {
      d.path(rect(-27, 286, 54, 13, 4), steel(-25, 0, 25, 0), mid, 1.8)
      for (const y of [337, 536]) d.path(rect(-111, y, 222, 13, 3), steel(-110, 0, 112, 0), mid, 1.5)
    }
    // Independent level glass, ticks and a moving triangular pointer.
    d.path(rect(-119, 345, 30, 217, 6), '#fffef6', mid, 1.5)
    for (let i = 0; i <= 20; i++)
      d.stroke(line(-114, 355 + i * 9.8, i % 5 === 0 ? -96 : -104, 355 + i * 9.8), mid, i % 5 === 0 ? 2 : 1)
    if (level.fill !== null)
      d.at(-89, 551 - level.fill * 1.96, 1, 0, () => d.path('M-13 0L2 -8L2 8Z', dark, white, 1))
    d.text(0, 216, raw ? 'TK-01    调蓄池' : 'TK-02    清水罐', 21, dark, 650, 'center')
    d.text(
      0,
      265,
      level.fill === null ? '— %' : level.fill.toFixed(1) + ' %',
      39,
      level.fill === null ? lost : hue,
      740,
      'center',
    )
    d.text(
      raw ? -76 : 83,
      659,
      'LT-0' + vessel + '    ' + (level.fill === null ? '无数据' : '液位'),
      16,
      mid,
      600,
      'center',
    )
  })
}

function meter(d, x, y, q) {
  d.at(x, y, 1, 0, () => {
    d.path(rect(-33, -19, 66, 38, 7), steel(0, -20, 0, 20), mid, 2)
    for (const a of [-1, 1]) flange(d, a * 34, 0)
    d.path(rect(-8, -45, 16, 28, 3), steel(-8, 0, 8, 0), mid, 1.6)
    d.path(rect(-42, -79, 84, 41, 8), '#356458', dark, 2)
    d.path(rect(-33, -72, 66, 26, 4), '#e0f4d4')
    d.text(0, -53, q === null ? '—' : q.toFixed(1), 18, dark, 700, 'center')
    d.path(oval(0, 0, 13), paper, mid, 1.8)
    d.text(0, 6, 'F', 16, dark, 800, 'center')
    d.text(0, 48, 'FT-01   /   m³/h', 16, mid, 600, 'center')
    d.text(
      0,
      79,
      q === null ? '流量不可用' : '合计  ' + q + ' m³/h',
      20,
      q === null ? lost : mint,
      650,
      'center',
    )
  })
}

export function plant(d, w, v, selection) {
  d.path(rect(0, 0, 1600, 900), paper)
  d.path(rect(0, 0, 1600, 109), '#fffcf4')
  d.path(rect(49, 28, 53, 53, 15), dark)
  for (let y = 48; y <= 66; y += 9) d.stroke(`M59 ${y}C68 ${y - 11} 78 ${y + 9} 92 ${y - 4}`, '#a4e6be', 3.5)
  d.text(123, 57, '青岚水厂  /  清水输配系统', 30, dark, 730)
  d.text(125, 82, 'QINGLAN    •    WATER TRANSFER     /     02', 14, mid, 600)
  for (const [x, col, label] of [
    [882, mint, '正向'],
    [986, '#2474aa', '反向'],
    [1090, off, '零流量'],
    [1216, warn, '报警'],
    [1315, '#ac7421', '数据中断'],
  ]) {
    d.path(oval(x, 55, 6), col)
    d.text(x + 15, 61, label, 17, mid, 550)
  }
  d.path(rect(1443, 35, 107, 39, 19), '#e1eee1')
  d.text(1496, 61, '模拟运行', 17, dark, 650, 'center')
  d.stroke(line(0, 109, 1600, 109), pale, 2)
  for (const [x, tag, title, right] of [
    [53, '01', '进水调蓄', 361],
    [411, '02', '并联泵组', 1002],
    [1055, '03', '流量计量与储水', 1547],
  ]) {
    d.text(x, 164, tag, 17, mint, 760)
    d.text(x + 36, 164, title, 19, mid, 620)
    d.stroke(line(x + 52 + title.length * 20, 157, right, 157), pale, 1.8)
  }
  // A single metered delivery and a separate reversible balancing line.
  const { total, travel, bypass } = v
  pipe(d, returnPath(w), bypass.value, bypass.integral * 3, w.tint, 15)
  pipe(d, 'M281 470L404 470', total, travel, w.tint)
  pipe(d, 'M1010 470L1329 470', total, travel, w.tint)
  for (const [i, p] of v.pumps.entries()) {
    const dy = i === 0 ? 1 : i === 1 ? 0 : -1,
      y = 282 + 188 * i
    const center = p.y
    const start = dy ? `M404 470L404 ${y + dy * 29}Q404 ${y} 433 ${y}` : 'M404 470L433 470'
    const end = dy ? `Q1010 ${y} 1010 ${y + dy * 29}L1010 470` : 'L1010 470'
    const branch =
      start +
      `C475 ${y} 467 ${center} ${p.x - 89 * p.scale} ${center}L${p.x + 54 * p.scale} ${center}C713 ${center} 699 ${y} 745 ${y}L981 ${y}` +
      end
    pipe(d, branch, p.flow.value, p.travel, w.tint)
    arrow(d, 452, y, p.flow.value, p.ink)
    arrow(d, 819, y, p.flow.value, p.ink)
    pump(d, p, selection === p.id)
    valve(d, 752, y, 'XV-0' + (i + 1), p.open)
    gauge(d, 908, y, p, v.t)
  }
  for (const x of [404, 1010]) {
    d.path(oval(x, 470, 15), steel(x - 11, 460, x + 10, 480), mid, 1.7)
    d.path(oval(x, 470, 7), '#678e7d')
  }
  flange(d, 317, 470)
  flange(d, 1267, 470)
  arrow(d, 354, 470, total, mint)
  arrow(d, 1223, 470, total, mint)
  meter(d, 1151, 470, total)
  tank(d, 195, 1, v.intake, v.t)
  tank(d, 1402, 2, v.storage, v.t)
  valve(d, 1039, 780, 'XV-04', v.bypassOpen)
  if (bypass.value !== null) arrow(d, 555, 780, -bypass.value, bypass.value < 0 ? '#2474aa' : mint)
  d.path(rect(623, 759, 326, 42, 10), '#fffff9', pale, 2)
  d.text(641, 786, w.annotation.text, 17, mid, 600)
  const signed = bypass.value === null ? '—' : (bypass.value > 0 ? '+' : '') + bypass.value
  d.text(930, 787, signed + ' m³/h', 20, dark, 710, 'right')
  d.stroke(line(50, 845, 1550, 845), pale, 2)
  const alerts = v.pumps.filter((p) => p.alarm).map((p) => p.id + '  出口压力高')
  for (const p of v.pumps) {
    if (!Number.isFinite(p.pressure)) alerts.push(p.id + '  PT 中断')
    if (p.missing) alerts.push(p.id + '  流量中断')
    if (p.shaft.value === null) alerts.push(p.id + '  转速中断')
  }
  if (v.bypassOpen === null) alerts.push('XV-04  未知')
  if (bypass.value === null) alerts.push('FT-02  中断')
  if (v.storage.fill === null) alerts.push('TK-02  液位中断')
  d.path(oval(65, 872, 9), alerts.length ? warn : mint)
  d.text(65, 878, alerts.length ? '!' : 'i', 15, white, 700, 'center')
  d.text(88, 878, alerts.join('   /   ') || '未收到报警或中断信号', 17, alerts.length ? warn : mid, 600)
  d.text(1548, 878, 'DSJ     /     A       •       ' + v.t.toFixed(2) + ' s', 16, mid, 600, 'right')
}
