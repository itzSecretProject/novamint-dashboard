import { navigate } from '../lib/hooks'
import { ArrowUpRight } from './icons'

/** Round ↗ button used in card corners. Pass `to` to link to a section. */
export function ArrowButton({ label, variant = '', to, onClick, className = '' }) {
  const handleClick = onClick ?? (to ? () => navigate(to) : undefined)
  return (
    <button type="button" className={`arrow-btn ${variant} ${className}`} aria-label={label} onClick={handleClick}>
      <ArrowUpRight size={14} />
    </button>
  )
}

/** Segmented control. `options` is a list of `[value, label]` pairs. */
export function Tabs({ value, onChange, options, className = '' }) {
  return (
    <div className={`tabs ${className}`} role="tablist">
      {options.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          className={value === id ? 'is-active' : ''}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle${checked ? ' is-on' : ''}`}
      onClick={onChange}
    >
      <span />
    </button>
  )
}
