import { splitMoney } from '../lib/format'
import { useCountUp } from '../lib/hooks'

/**
 * Dollar amount that counts up to `value`, with smaller cents ("$2,436.00").
 * `sign` forces a leading +/−; otherwise only negatives get a sign.
 */
export function Money({ value, className = '', cents = true, sign = false, as: Tag = 'p', duration }) {
  const animated = useCountUp(value, duration)
  const { int, cents: centsPart } = splitMoney(animated)
  const prefix = value < 0 ? '-' : sign ? '+' : ''

  return (
    <Tag className={`money ${className}`}>
      {prefix}${int}
      {cents && <span className="money__cents">.{centsPart}</span>}
    </Tag>
  )
}

/** Plain number that counts up to `value`. */
export function CountUp({ value, decimals = 0, prefix = '', suffix = '' }) {
  const animated = useCountUp(value)
  const text = animated.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  return `${prefix}${text}${suffix}`
}
