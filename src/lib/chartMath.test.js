import { describe, expect, it } from 'vitest'
import { niceDomain, smoothPath } from './chartMath'
import { projectSavings } from './projection'

describe('niceDomain', () => {
  it('starts at zero by default and rounds the top up to a whole step', () => {
    // 4 ticks of 1.5 → 0, 1.5, 3, 4.5, 6
    expect(niceDomain(2.4, 5.1)).toEqual([0, 6])
  })

  it('hugs the data with round ticks when zero is off', () => {
    // 4 ticks of 3000 → 11K, 14K, 17K, 20K, 23K
    expect(niceDomain(12000, 21000, { zero: false })).toEqual([11000, 23000])
  })
})

describe('smoothPath', () => {
  it('returns an empty path for fewer than two points', () => {
    expect(smoothPath([[0, 0]])).toBe('')
  })

  it('draws one cubic segment per pair of points', () => {
    const d = smoothPath([
      [0, 0],
      [10, 10],
      [20, 0],
    ])
    expect(d.startsWith('M0 0')).toBe(true)
    expect(d.match(/C/g)).toHaveLength(2)
    expect(d.endsWith('20 0')).toBe(true)
  })
})

describe('projectSavings', () => {
  it('starts at the current balance', () => {
    const [first] = projectSavings({ start: 1000, monthly: 100 })
    expect(first.plan).toBe(1000)
    expect(first.base).toBe(1000)
  })

  it('grows faster than the interest-free minimum', () => {
    const data = projectSavings({ start: 1000, monthly: 500 })
    expect(data).toHaveLength(13)
    expect(data.at(-1).plan).toBeGreaterThan(data.at(-1).base)
  })

  it('compounds monthly interest', () => {
    const data = projectSavings({ start: 1200, monthly: 0, apy: 0.12, minimum: 0, labels: ['a', 'b'] })
    expect(data[1].plan).toBeCloseTo(1212)
  })
})
