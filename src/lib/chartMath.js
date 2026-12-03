/** Geometry helpers for the hand-rolled SVG charts. */

const CURVE_TENSION = 0.18

/** Smooth SVG path through `points` ([x, y] pairs), via Catmull-Rom → cubic Bézier. */
export function smoothPath(points) {
  if (points.length < 2) return ''
  let d = `M${points[0][0]} ${points[0][1]}`
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) * CURVE_TENSION, p1[1] + (p2[1] - p0[1]) * CURVE_TENSION]
    const c2 = [p2[0] - (p3[0] - p1[0]) * CURVE_TENSION, p2[1] - (p3[1] - p1[1]) * CURVE_TENSION]
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`
  }
  return d
}

/**
 * Rounded [min, max] for a y axis split into `ticks` equal steps.
 * With `zero` the axis starts at 0; otherwise it hugs the data with ~10% headroom below.
 */
export function niceDomain(lo, hi, { zero = true, ticks = 4 } = {}) {
  const span = zero ? hi : hi - lo
  const step = (10 ** Math.floor(Math.log10(span || 1)) / 2) * ticks
  const tick = step / ticks
  const min = zero ? 0 : Math.max(0, Math.floor((lo - span * 0.1) / tick) * tick)
  const max = min + Math.ceil((hi + span * 0.06 - min) / step) * step
  return [min, max]
}
