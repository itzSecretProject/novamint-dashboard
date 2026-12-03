const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const two = (n) => String(n).padStart(2, '0')

/** 2436.5 → { int: '2,436', cents: '50' } */
export function splitMoney(value) {
  const abs = Math.abs(value)
  const fixed = abs.toFixed(2)
  const [int, cents] = fixed.split('.')
  return { int: Number(int).toLocaleString('en-US'), cents }
}

/** 1234.5 → '$1,234.50' */
export const money = (value, { decimals = 2 } = {}) =>
  `$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`

/** -26.99 → '-$26.99', 3563 → '+$3,563.00' */
export const signedMoney = (value) => `${value < 0 ? '-' : '+'}${money(value)}`

/** '2026-11-08T19:15' → '8 Nov · 19:15 PM' (the mockup's format) */
export function txDate(iso) {
  const d = new Date(iso)
  const h = d.getHours()
  return `${d.getDate()} ${MONTHS[d.getMonth()]} · ${two(h)}:${two(d.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`
}

export const longDate = (iso) => {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`
}

export const time = (iso) => {
  const d = new Date(iso)
  return `${two(d.getHours())}:${two(d.getMinutes())}`
}

export const dayKey = (iso) => iso.slice(0, 10)

export const localIso = (d = new Date()) =>
  `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`

export const pct = (part, total) => (total ? Math.round((part / total) * 100) : 0)
