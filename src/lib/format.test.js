import { describe, expect, it } from 'vitest'
import { dayKey, localIso, longDate, money, pct, signedMoney, splitMoney, time, txDate } from './format'

describe('splitMoney', () => {
  it('splits into a grouped integer part and two-digit cents', () => {
    expect(splitMoney(2436.5)).toEqual({ int: '2,436', cents: '50' })
  })

  it('drops the sign', () => {
    expect(splitMoney(-1200)).toEqual({ int: '1,200', cents: '00' })
  })

  it('rounds to the nearest cent', () => {
    expect(splitMoney(9.999)).toEqual({ int: '10', cents: '00' })
  })
})

describe('money', () => {
  it('formats with two decimals by default', () => {
    expect(money(1234.5)).toBe('$1,234.50')
  })

  it('accepts a custom number of decimals', () => {
    expect(money(1234.5, { decimals: 0 })).toBe('$1,235')
  })

  it('always shows the absolute value', () => {
    expect(money(-26.99)).toBe('$26.99')
  })
})

describe('signedMoney', () => {
  it('prefixes income with + and spending with -', () => {
    expect(signedMoney(3563)).toBe('+$3,563.00')
    expect(signedMoney(-26.99)).toBe('-$26.99')
  })
})

describe('dates', () => {
  const iso = '2026-11-08T19:15'

  it('formats transaction dates like the mockup', () => {
    expect(txDate(iso)).toBe('8 Nov · 19:15 PM')
    expect(txDate('2026-11-08T09:05')).toBe('8 Nov · 09:05 AM')
  })

  it('formats long dates and times', () => {
    expect(longDate(iso)).toBe('8 November 2026')
    expect(time(iso)).toBe('19:15')
  })

  it('keys by calendar day', () => {
    expect(dayKey(iso)).toBe('2026-11-08')
  })

  it('round-trips a local Date to the data format', () => {
    expect(localIso(new Date(2026, 0, 2, 3, 4))).toBe('2026-01-02T03:04')
  })
})

describe('pct', () => {
  it('rounds to a whole percentage', () => {
    expect(pct(1, 3)).toBe(33)
  })

  it('returns 0 for a zero total instead of NaN', () => {
    expect(pct(5, 0)).toBe(0)
  })
})
