// Fixture grammar only. Bound flatness by the distance of each handle to
// the finite chord. The convex hull encloses the subcurve. Also split folds.
export function flatten(d, tolerance) {
  const tokens = d.match(/[MLQCZ]|-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi)
  let i = 0
  const point = () => [+tokens[i++], +tokens[i++]]
  const points = []
  const add = (p) => {
    const last = points.at(-1)
    if (!last || Math.hypot(last[0] - p[0], last[1] - p[1]) > 1e-6) points.push(p)
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  function cubic(a, b, c, d, depth = 0) {
    const dx = d[0] - a[0],
      dy = d[1] - a[1],
      l = dx * dx + dy * dy
    function dist([x, y]) {
      const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0
      return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)
    }
    if (depth >= 16 || Math.max(dist(b), dist(c)) <= tolerance) return add(d)
    const e = mid(a, b),
      f = mid(b, c),
      g = mid(c, d),
      h = mid(e, f),
      j = mid(f, g),
      k = mid(h, j)
    cubic(a, e, h, k, depth + 1)
    cubic(k, j, g, d, depth + 1)
  }
  while (i < tokens.length) {
    const op = tokens[i++]
    switch (op) {
      case 'M':
      case 'L':
        add(point())
        break
      case 'C':
        cubic(points.at(-1), point(), point(), point())
        break
      case 'Q': {
        const a = points.at(-1),
          b = point(),
          c = point()
        const handle = (p) => p.map((x, i) => (x + 2 * b[i]) / 3)
        cubic(a, handle(a), handle(c), c)
        break
      }
      case 'Z':
        add(points[0])
        break
      default:
        throw Error('Unsupported command ' + op)
    }
  }
  return points
}

// Preserve the distance origin through corners. Each visible dash is stroked
// as one polyline with its own round ends.
export function dashes(points, [on, off, travel]) {
  const period = on + off,
    segments = []
  let phase = ((-travel % period) + period) % period
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      dx = points[i][0] - x,
      dy = points[i][1] - y
    const n = Math.hypot(dx, dy)
    const at = (t) => [x + (t * dx) / n, y + (t * dy) / n]
    for (let t = 0; t < n - 1e-7; ) {
      const visible = phase < on,
        limit = visible ? on : period
      const end = Math.min(n, t + limit - phase)
      if (visible) {
        if (!phase || !segments.length) segments.push([at(t)])
        segments.at(-1).push(at(end))
      }
      phase += end - t
      if (phase >= limit - 1e-7) phase = visible ? on : 0
      t = end
    }
  }
  return segments
}
