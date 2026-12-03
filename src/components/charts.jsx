import { useId, useState } from 'react'
import { niceDomain, smoothPath } from '../lib/chartMath'
import { useSize } from '../lib/hooks'

const PAD = { left: 34, right: 6, top: 10, bottom: 24 }

/** Columns top out below the plot edge to leave room for the value label. */
const COLUMN_FILL_PCT = 86

/**
 * Line / area chart with a hover crosshair.
 * `series`: [{ key, label, color, area?, dashed? }]
 * `format(value, isAxis)` formats both axis ticks and tooltip values.
 */
export function LineChart({ data, xKey, series, format = (v) => v, ticks = 4, zero = true, className = '' }) {
  const [ref, { width, height }] = useSize()
  const [hover, setHover] = useState(null)
  const gradientId = useId().replace(/:/g, '')

  const values = data.flatMap((d) => series.map((s) => d[s.key]))
  const [min, max] = niceDomain(Math.min(...values), Math.max(...values), { zero, ticks })
  const w = Math.max(0, width - PAD.left - PAD.right)
  const h = Math.max(0, height - PAD.top - PAD.bottom)
  const x = (i) => PAD.left + (data.length === 1 ? w / 2 : (i / (data.length - 1)) * w)
  const y = (v) => PAD.top + h - ((v - min) / (max - min)) * h

  const half = w / (2 * Math.max(1, data.length - 1))
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => min + ((max - min) / ticks) * i)

  return (
    <div className={`lc ${className}`} ref={ref} onMouseLeave={() => setHover(null)}>
      {width > 0 && (
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`${gradientId}-${s.key}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {tickValues.map((t) => (
            <line key={t} x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="lc__grid" />
          ))}

          {series.map((s) => {
            const line = smoothPath(data.map((d, i) => [x(i), y(d[s.key])]))
            return (
              <g key={s.key}>
                {s.area && (
                  <path
                    className="lc__area"
                    d={`${line} L${x(data.length - 1)} ${PAD.top + h} L${x(0)} ${PAD.top + h} Z`}
                    fill={`url(#${gradientId}-${s.key})`}
                  />
                )}
                <path
                  className="lc__line"
                  d={line}
                  pathLength="1"
                  stroke={s.color}
                  strokeDasharray={s.dashed ? '4 5' : undefined}
                  fill="none"
                />
              </g>
            )
          })}

          {hover !== null && (
            <g>
              <line className="lc__cross" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + h} />
              {series.map((s) => (
                <circle
                  key={s.key}
                  cx={x(hover)}
                  cy={y(data[hover][s.key])}
                  r="4.5"
                  fill="#1f1d1b"
                  stroke={s.color}
                  strokeWidth="2.5"
                />
              ))}
            </g>
          )}
        </svg>
      )}

      {tickValues.map((t) => (
        <span key={t} className="lc__y" style={{ top: y(t) }}>
          {format(t, true)}
        </span>
      ))}

      <div className="lc__x" style={{ left: PAD.left, right: PAD.right }}>
        {data.map((d, i) => (
          // x positions are ordinal and labels can repeat (Dec → Dec), so key by index
          <span key={i} style={{ left: x(i) - PAD.left }} className={hover === i ? 'is-active' : ''}>
            {d[xKey]}
          </span>
        ))}
      </div>

      <div className="lc__hit" style={{ left: PAD.left - half, width: w + 2 * half }}>
        {data.map((_, i) => (
          <span key={i} onMouseEnter={() => setHover(i)} />
        ))}
      </div>

      {hover !== null && (
        <div
          className={`lc__tip${x(hover) > width * 0.7 ? ' is-left' : ''}`}
          style={{ left: x(hover), top: y(Math.max(...series.map((s) => data[hover][s.key]))) }}
        >
          <strong>{data[hover][xKey]}</strong>
          {series.map((s) => (
            <span key={s.key}>
              <i style={{ background: s.color }} />
              {s.label}
              <b>{format(data[hover][s.key])}</b>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/** Simple rounded column chart (weekly spending). */
export function ColumnChart({ data, xKey, yKey, format, highlight = 'max' }) {
  const [active, setActive] = useState(null)
  const max = Math.max(...data.map((d) => d[yKey]))
  const avg = data.reduce((sum, d) => sum + d[yKey], 0) / data.length
  const peakIndex = data.findIndex((d) => d[yKey] === max)
  const heightPct = (value) => (value / max) * COLUMN_FILL_PCT

  return (
    <div className="cc" onMouseLeave={() => setActive(null)}>
      <div className="cc__plot" aria-hidden="true">
        <div className="cc__avg" style={{ bottom: `${heightPct(avg)}%` }}>
          <span>avg {format(avg)}</span>
        </div>
      </div>
      {data.map((d, i) => {
        const isHighlighted = active === null ? highlight === 'max' && i === peakIndex : active === i
        return (
          <div key={d[xKey]} className="cc__col" onMouseEnter={() => setActive(i)}>
            <div className="cc__track">
              {isHighlighted && (
                <span className="cc__tip" style={{ bottom: `calc(${heightPct(d[yKey])}% + 6px)` }}>
                  {format(d[yKey])}
                </span>
              )}
              <span
                className={`cc__bar${isHighlighted ? ' is-hi' : ''}`}
                style={{ height: `${heightPct(d[yKey])}%`, '--i': i }}
              />
            </div>
            <span className="cc__label">{d[xKey]}</span>
          </div>
        )
      })}
    </div>
  )
}

/** Horizontal progress bar. */
export function Progress({ value, max, color, className = '' }) {
  const fillPct = Math.min(100, (value / max) * 100)
  return (
    <span className={`progress ${className}`}>
      <span style={{ width: `${fillPct}%`, background: color }} />
    </span>
  )
}
