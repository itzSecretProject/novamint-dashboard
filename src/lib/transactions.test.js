import { describe, expect, it } from 'vitest'
import {
  groupByDay,
  matchesDirection,
  referenceFor,
  sumIncome,
  sumSpending,
  summarizeByCategory,
  topMerchants,
} from './transactions'

const tx = (id, name, amount, date, category = 'Shopping') => ({ id, name, amount, date, category })

const list = [
  tx('a', 'Salary', 3000, '2026-11-08T09:00', 'Salary'),
  tx('b', 'Coffee', -4.5, '2026-11-08T10:00', 'Food'),
  tx('c', 'Coffee', -5.5, '2026-11-07T08:00', 'Food'),
  tx('d', 'Shoes', -120, '2026-11-06T18:00'),
]

describe('matchesDirection', () => {
  it('filters by sign', () => {
    expect(list.filter(matchesDirection('all'))).toHaveLength(4)
    expect(list.filter(matchesDirection('income')).map((t) => t.id)).toEqual(['a'])
    expect(list.filter(matchesDirection('spending')).map((t) => t.id)).toEqual(['b', 'c', 'd'])
  })
})

describe('totals', () => {
  it('sums income and spending as positive numbers', () => {
    expect(sumIncome(list)).toBe(3000)
    expect(sumSpending(list)).toBe(130)
  })

  it('returns 0 for an empty list', () => {
    expect(sumIncome([])).toBe(0)
    expect(sumSpending([])).toBe(0)
  })
})

describe('groupByDay', () => {
  it('groups consecutive transactions and keeps a running index', () => {
    const groups = groupByDay(list, (iso) => iso.slice(0, 10))
    expect(groups.map((g) => g.key)).toEqual(['2026-11-08', '2026-11-07', '2026-11-06'])
    expect(groups[0].items.map(({ tx: t, index }) => [t.id, index])).toEqual([
      ['a', 0],
      ['b', 1],
    ])
    expect(groups[2].items[0].index).toBe(3)
  })
})

describe('summarizeByCategory', () => {
  it('counts and totals per category, most frequent first', () => {
    expect(summarizeByCategory(list)[0]).toEqual({ name: 'Food', count: 2, total: -10 })
  })
})

describe('topMerchants', () => {
  it('ranks spending by merchant and ignores income', () => {
    const top = topMerchants(list)
    expect(top.map((m) => [m.sample.name, m.total, m.count])).toEqual([
      ['Shoes', 120, 1],
      ['Coffee', 10, 2],
    ])
  })

  it('respects the limit', () => {
    expect(topMerchants(list, 1)).toHaveLength(1)
  })
})

describe('referenceFor', () => {
  it('builds a stable reference from id and date', () => {
    expect(referenceFor(tx('t12', 'X', -1, '2026-11-08T10:00'))).toBe('NVM-T12-1108')
  })
})
