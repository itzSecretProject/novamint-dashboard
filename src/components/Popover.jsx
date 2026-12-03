import { useDismiss } from '../lib/hooks'

/**
 * Anchored dropdown panel. Closes on outside click or Escape.
 * `trigger` is the element that opens it; the parent owns `open` state.
 */
export function Popover({ open, onClose, trigger, label, className = '', children }) {
  const ref = useDismiss(open, onClose)
  return (
    <div className="popover-anchor" ref={ref}>
      {trigger}
      {open && (
        <div className={`popover ${className}`} role="dialog" aria-label={label}>
          {children}
        </div>
      )}
    </div>
  )
}
