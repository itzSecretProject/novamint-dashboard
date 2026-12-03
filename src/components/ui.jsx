import {
  ArrowLeftRight,
  Briefcase,
  Car,
  Landmark,
  Laptop,
  House,
  Plane,
  Receipt,
  Shirt,
  ShieldCheck,
  ShoppingCart,
  Store,
  Tv,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react'
import { useEffect } from 'react'
import { categories, contacts } from '../data'
import { splitMoney } from '../lib/format'
import { navigate, useCountUp } from '../lib/hooks'
import { useStore } from '../store'
import { ArrowUpRight, brandIcons } from './icons'

/* ---------- animated money ---------- */

export function Money({ value, className = '', cents = true, sign = false, as: Tag = 'p', duration }) {
  const v = useCountUp(value, duration)
  const { int, cents: c } = splitMoney(v)
  return (
    <Tag className={`money ${className}`}>
      {sign ? (value < 0 ? '-' : '+') : value < 0 ? '-' : ''}${int}
      {cents && <span className="money__cents">.{c}</span>}
    </Tag>
  )
}

export function CountUp({ value, decimals = 0, prefix = '', suffix = '' }) {
  const v = useCountUp(value)
  return (
    <>
      {prefix}
      {v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </>
  )
}

/* ---------- buttons ---------- */

export function ArrowButton({ label, variant = '', to, onClick, className = '' }) {
  return (
    <button
      type="button"
      className={`arrow-btn ${variant} ${className}`}
      aria-label={label}
      onClick={onClick ?? (to ? () => navigate(to) : undefined)}
    >
      <ArrowUpRight size={14} />
    </button>
  )
}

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

/* ---------- icons for transactions / categories ---------- */

const lucide = {
  cart: ShoppingCart,
  food: Utensils,
  car: Car,
  shirt: Shirt,
  tv: Tv,
  laptop: Laptop,
  store: Store,
  plane: Plane,
  transfer: ArrowLeftRight,
  bank: Landmark,
  briefcase: Briefcase,
  receipt: Receipt,
  zap: Zap,
  wifi: Wifi,
  home: House,
  shield: ShieldCheck,
}

export function Glyph({ name, size = 18 }) {
  const Icon = lucide[name] ?? Receipt
  return <Icon size={size} strokeWidth={1.7} />
}

const contactById = Object.fromEntries(contacts.map((c) => [c.id, c]))
export const getContact = (id) => contactById[id]

/** Square icon used in every transaction list. */
export function TxIcon({ tx, size = 38 }) {
  const style = { width: size, height: size }
  if (tx.contact) {
    return (
      <span className="tx__icon tx__icon--avatar" style={style}>
        <img src={contactById[tx.contact]?.avatar} alt="" />
      </span>
    )
  }
  const Brand = tx.brand && brandIcons[tx.brand]
  const iconSize = Math.round(size * 0.52)
  return (
    <span className="tx__icon" style={style}>
      {Brand ? (
        <Brand size={iconSize} />
      ) : (
        <Glyph name={tx.icon ?? categories[tx.category]?.icon} size={iconSize - 1} />
      )}
    </span>
  )
}

/* ---------- toast ---------- */

export function Toast() {
  const { state, act } = useStore()
  const toast = state.toast
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => act('clearToast', { id: toast.id }), 2800)
    return () => clearTimeout(t)
  }, [toast, act])
  if (!toast) return null
  return (
    <div className="toast" role="status" key={toast.id}>
      <span className="toast__dot" />
      {toast.text}
    </div>
  )
}
