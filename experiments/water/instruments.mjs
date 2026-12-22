import { oval, rect, line, grad } from './drawing.mjs'

export function instruments(d, v, anchors, selected) {
  const p = v.pumps[0],
    fog = '#9cbfc9',
    white = '#ebf4f4',
    gold = '#fdbe78'
  const ink = p.missing ? gold : p.flow.value < 0 ? '#83afff' : p.flow.value === 0 ? fog : '#63f7d6'
  if (!anchors) d.path(rect(0, 0, 1600, 900), '#071726')
  d.path(rect(0, 0, 1600, 181), grad(0, 0, 0, 181, '#04121ec9', '#04121e00'))
  d.path(rect(0, 660, 1600, 240), grad(0, 660, 0, 900, '#04121e00', '#04121ee3', '#04121e'))
  d.stroke(line(55, 78, 1545, 78), '#a1e5ef45', 1.3)
  for (let i = 0; i < 3; i++) d.stroke(line(59 + 11 * i, 51, 71 + 11 * i, 28), ink, 4.5)
  d.text(115, 48, 'DSJ     /     FLOW LABORATORY', 18, white, 670)
  d.text(1544, 47, 'SECTION    B   —   01      /      SIMULATION', 16, fog, 600, 'right')
  d.text(53, 171, '涡流剖面', 54, white, 730)
  d.text(56, 211, 'P-101     /     离心泵流场', 22, ink, 540)
  d.text(56, 244, 'CENTRIFUGAL PUMP    •    CUTAWAY', 15, fog, 570)
  d.text(1543, 161, p.state, 31, ink, 650, 'right')
  d.text(
    1543,
    196,
    'FT  /  ' +
      p.bind +
      '     •     ' +
      (p.missing ? 'SIGNAL LOST' : p.flow.value === 0 ? 'ZERO' : p.flow.value < 0 ? 'REVERSE' : 'FORWARD'),
    16,
    ink,
    600,
    'right',
  )
  if (anchors) {
    for (const [i, [x, y]] of anchors.entries()) {
      const left = i === 0,
        X = x * 1600,
        Y = y * 900
      const tx = left ? 295 : 1293,
        ty = [355, 618, 253][i]
      const col = i === 1 ? gold : ink
      d.path(rect(left ? 47 : 1320, ty - 37, left ? 193 : 235, 36, 6), '#061422df')
      d.stroke(
        `M${X} ${Y}L${X + (left ? -75 : 75)} ${Y}L${tx} ${ty}L${left ? 57 : 1543} ${ty}`,
        col + '9c',
        1.3,
      )
      d.path(oval(X, Y, 7), '#071929', col, 1.3)
      d.path(oval(X, Y, 2.5), col)
      d.text(
        left ? 57 : 1542,
        ty - 14,
        ['01    /    主轴   SHAFT', '02    /    叶轮   IMPELLER', '03    /    蜗壳   VOLUTE'][i],
        17,
        white,
        580,
        left ? 'left' : 'right',
      )
    }
    d.text(
      56,
      694,
      selected ? 'PICK   /   ' + selected.toUpperCase() : 'PERSPECTIVE    /    28°',
      15,
      fog,
      560,
    )
  } else {
    d.text(800, 360, '简化显示   /   REDUCED VIEW', 30, gold, 650, 'center')
    d.text(800, 418, '空间视图与流场效果不可用', 22, white, 500, 'center')
    d.text(
      800,
      477,
      p.state + '    /    ' + (p.shaft.value === null ? '转速中断' : p.shaft.value === 0 ? '停转' : '旋转'),
      25,
      ink,
      650,
      'center',
    )
  }
  d.stroke(line(55, 734, 1545, 734), '#a1e5ef66', 1.3)
  for (let i = 0; i <= 120; i++) {
    const x = 55 + (1490 * i) / 120
    d.stroke(line(x, 734, x, i % 10 ? 739 : 746), i % 10 ? '#88bfc959' : fog, 1)
  }
  const fields = [
    [56, '流量    /    FLOW', p.flow.value, 'm³/h', ink],
    [498, '轴速    /    SHAFT', p.shaft.value, 'rpm', gold],
    [931, '压力    /    PRESSURE', Number.isFinite(p.pressure) ? p.pressure.toFixed(2) : null, 'MPa', white],
  ]
  for (const [x, name, value, unit, color] of fields) {
    d.text(x, 786, name, 17, fog, 560)
    const width = d.text(x, 852, value ?? '中断', 47, value === null ? gold : color, 700)
    d.text(x + width + 17, 851, unit, 20, fog, 530)
  }
  d.text(1544, 786, 'REPLAY     /     T +', 16, fog, 560, 'right')
  d.text(1544, 845, v.t.toFixed(2) + ' s', 29, white, 600, 'right')
}
