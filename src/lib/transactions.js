/** Pure helpers for slicing the transaction list. */

import { dayKey } from './format'

export const TX_DIRECTIONS = [
  ['all', 'All'],
  ['income', 'Income'],
  ['spending', 'Spending'],
]

/** Predicate for the All / Income / Spending tabs. */
export const matchesDirection = (direction) => (tx) =>
  direction === 'all' || (direction === 'income' ? tx.amount > 0 : tx.amount < 0)

export const sumIncome = (list) => list.reduce((sum, tx) => (tx.amount > 0 ? sum + tx.amount : sum), 0)

/** Total spent, as a positive number. */
export const sumSpending = (list) => list.reduce((sum, tx) => (tx.amount < 0 ? sum - tx.amount : sum), 0)

/**
 * Groups consecutive transactions by calendar day, keeping list order.
 * Each item gets a running `index` so rows can stagger their entrance.
 */
export function groupByDay(list, labelFor) {
  const groups = []
  list.forEach((tx, index) => {
    const key = dayKey(tx.date)
    const last = groups.at(-1)
    const entry = { tx, index }
    if (last?.key === key) last.items.push(entry)
    else groups.push({ key, label: labelFor(tx.date), items: [entry] })
  })
  return groups
}

/** Totals per category, most frequent first. */
export function summarizeByCategory(list) {
  const byName = new Map()
  for (const tx of list) {
    const row = byName.get(tx.category) ?? { name: tx.category, count: 0, total: 0 }
    row.count += 1
    row.total += tx.amount
    byName.set(tx.category, row)
  }
  return [...byName.values()].sort((a, b) => b.count - a.count)
}

/** Spending totals per merchant, biggest first. */
export function topMerchants(list, limit = 4) {
  const byName = new Map()
  for (const tx of list) {
    if (tx.amount >= 0) continue
    const row = byName.get(tx.name) ?? { sample: tx, total: 0, count: 0 }
    row.total -= tx.amount
    row.count += 1
    byName.set(tx.name, row)
  }
  return [...byName.values()].sort((a, b) => b.total - a.total).slice(0, limit)
}

/** Human-readable reference shown on the detail panel, e.g. `NVM-T12-1108`. */
export const referenceFor = (tx) =>
  `NVM-${tx.id.toUpperCase().slice(0, 8)}-${tx.date.slice(5, 7)}${tx.date.slice(8, 10)}`
