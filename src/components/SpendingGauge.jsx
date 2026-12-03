import { useMemo } from 'react'

/**
 * Half-circle gauge split into category arcs. The selected segment and the
 * wedge beneath it are pushed outward from the centre, as in the mockup.
 */

const GEOMETRY = { cx: 131, cy: 118, radius: 107, gapDeg: 4.5, wedgeInner: 53, wedgeOuter: 99, popPx: 9 }
const SELECTED_OVERLAP_DEG = 2.5

function polar(radius, deg) {
  const rad = (deg * Math.PI) / 180
  return [GEOMETRY.cx + radius * Math.cos(rad), GEOMETRY.cy - radius * Math.sin(rad)]
}

function arcPath(radius, fromDeg, toDeg) {
  const [x1, y1] = polar(radius, fromDeg)
  const [x2, y2] = polar(radius, toDeg)
  return `M${x1} ${y1} A${radius} ${radius} 0 0 1 ${x2} ${y2}`
}

function wedgePath(fromDeg, toDeg) {
  const { wedgeInner: inner, wedgeOuter: outer } = GEOMETRY
  const [ax, ay] = polar(outer, fromDeg)
  const [bx, by] = polar(outer, toDeg)
  const [cx, cy] = polar(inner, toDeg)
  const [dx, dy] = polar(inner, fromDeg)
  return `M${ax} ${ay} A${outer} ${outer} 0 0 1 ${bx} ${by} L${cx} ${cy} A${inner} ${inner} 0 0 0 ${dx} ${dy} Z`
}

function popTransform(segment) {
  const mid = (((segment.from + segment.to) / 2) * Math.PI) / 180
  return `translate(${GEOMETRY.popPx * Math.cos(mid)}px, ${-GEOMETRY.popPx * Math.sin(mid)}px)`
}

/** Lays the segments out left → right across 180°, proportional to `pct`. */
function layoutSegments(segments) {
  const usable = 180 - GEOMETRY.gapDeg * (segments.length - 1)
  let cursor = 180
  return segments.map((segment) => {
    const span = (segment.pct / 100) * usable
    const laidOut = { ...segment, from: cursor, to: cursor - span }
    cursor -= span + GEOMETRY.gapDeg
    return laidOut
  })
}

export function SpendingGauge({ segments, selectedId, onSelect }) {
  const arcs = useMemo(() => layoutSegments(segments), [segments])
  return (
    <svg className="gauge" viewBox="0 0 262 130" width="262" height="130" role="img" aria-label="Spending by category">
      {arcs.map((segment, index) => {
        const isSelected = segment.id === selectedId
        const s = isSelected
          ? { ...segment, from: segment.from + SELECTED_OVERLAP_DEG, to: segment.to - SELECTED_OVERLAP_DEG }
          : segment
        const d = arcPath(GEOMETRY.radius, s.from, s.to)

        return (
          <g
            key={s.id}
            className="gauge__seg"
            style={{ transform: isSelected ? popTransform(s) : 'none' }}
            onMouseEnter={() => onSelect(s.id)}
          >
            {isSelected && (
              <path
                className="gauge__wedge"
                d={wedgePath(s.from - 1, s.to + 1)}
                fill="#353233"
                stroke="#353233"
                strokeWidth="6"
                strokeLinejoin="round"
              />
            )}
            {/* wide invisible stroke = bigger hover target */}
            <path d={d} stroke="transparent" strokeWidth="22" fill="none" />
            <path
              className="gauge__arc"
              style={{ '--i': index }}
              pathLength="1"
              d={d}
              stroke={s.color}
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )
      })}
    </svg>
  )
}
