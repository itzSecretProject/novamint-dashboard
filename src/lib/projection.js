const MONTH_LABELS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Twelve-month savings forecast, one point per month (month 0 = today).
 *
 * - `plan`: `start` plus `monthly` deposits, growing at `apy` compounded monthly
 * - `base`: `start` plus a flat `minimum` deposit, no interest
 */
export function projectSavings({ start, monthly, apy = 0.04, minimum = 250, labels = MONTH_LABELS }) {
  const monthlyRate = apy / 12
  return labels.map((m, month) => ({
    m,
    plan: (start + monthly * month) * (1 + monthlyRate) ** month,
    base: start + minimum * month,
  }))
}
