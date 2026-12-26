// Small multiples for the fixed example. Vertical separation shows coincident IDs.
export function chart(kept, pruned) {
  const ink = '#193042', muted = '#496174', teal = '#00695d', rust = '#ad381d'
  const out = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 408" font-family="DejaVu Sans, sans-serif">',
    '<title>Spot a returns to position four after reversal only if its history survives</title>',
    '<rect width="960" height="408" fill="#f8fafb"/>',
    '<path d="M520 22V384 M24 79H936 M24 172H936 M24 265H936" stroke="#d1dbdf"/>',
  ]
  function label(x, y, value, size = 16, color = ink, weight = 400, align = 'middle') {
    out.push(`<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" font-weight="${weight}" fill="${color}">${value}</text>`)
  }
  label(24, 40, 'Belt', 19, ink, 700, 'start')
  label(24, 66, 'Time', 14, muted, 400, 'start')
  for (const [i, move] of ['Forward', 'Forward', 'Reverse'].entries()) {
    label(24, 121 + i * 93, (i + 2) + ' s', 20, ink, 700, 'start')
    label(24, 146 + i * 93, move, 14, muted, 400, 'start')
  }
  for (const [x, frames, heading, caption, accent] of [
    [168, kept, 'Keep hidden positions', 'a returns at position 4', teal],
    [588, pruned, 'Discard on exit', 'a is missing after reversal', rust],
  ]) {
    label(x + 140, 40, heading, 19, ink, 700)
    for (const p of [0, 2, 4]) label(x + p * 70, 66, String(p), 14, muted)
    for (const t of [2, 3, 4]) {
      const y = 125 + (t - 2) * 93
      out.push(`<rect x="${x - 27}" y="${y - 36}" width="334" height="72" fill="#e5ecf0" rx="9"/>`)
      for (const p of [0, 2, 4]) {
        out.push(`<path d="M${x + p * 70} ${y - 31}v62" stroke="#a9bcc8" stroke-dasharray="3 4"/>`)
      }
      for (const [id, p] of frames[t].hits) {
        const cx = x + p * 70
        const cy = y + ({ c: -17, d: 17 }[id] ?? 0)
        out.push(`<circle cx="${cx}" cy="${cy}" r="15" fill="${id === 'a' ? teal : ink}"/>`)
        label(cx, cy + 5, id, 16, 'white', 700)
      }
    }
    label(x + 140, 381, caption, 16, accent, 700)
  }
  return [...out, '</svg>', ''].join('\n')
}
