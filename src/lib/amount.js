/** Keypad input for the Send money panel. Amounts are kept as strings while typing. */

export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del']

const MAX_INTEGER_DIGITS = 6
const MAX_DECIMALS = 2

/**
 * Returns the amount string after pressing `key`.
 * Caps the amount at 999,999.99 and ignores keys that would make it invalid.
 */
export function appendKey(amount, key) {
  if (key === 'del') return amount.slice(0, -1)
  if (key === '.') return amount.includes('.') ? amount : `${amount || '0'}.`

  const [integer, decimals] = amount.split('.')
  if (decimals !== undefined && decimals.length >= MAX_DECIMALS) return amount
  if (decimals === undefined && integer.length >= MAX_INTEGER_DIGITS) return amount
  if (amount === '0') return key
  return amount + key
}

/** Maps a KeyboardEvent key to a keypad key, or null if it isn't one. */
export function keypadKeyFor(eventKey) {
  if (/^\d$/.test(eventKey)) return eventKey
  if (eventKey === '.' || eventKey === ',') return '.'
  if (eventKey === 'Backspace') return 'del'
  return null
}
