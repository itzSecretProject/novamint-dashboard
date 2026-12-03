import { describe, expect, it } from 'vitest'
import { appendKey, keypadKeyFor } from './amount'

const type = (keys) => keys.reduce(appendKey, '')

describe('appendKey', () => {
  it('builds up an amount digit by digit', () => {
    expect(type(['1', '2', '.', '5'])).toBe('12.5')
  })

  it('adds a leading zero before a bare decimal point', () => {
    expect(type(['.', '5'])).toBe('0.5')
  })

  it('ignores a second decimal point', () => {
    expect(type(['1', '.', '.', '2'])).toBe('1.2')
  })

  it('allows at most two decimals', () => {
    expect(type(['1', '.', '2', '3', '4'])).toBe('1.23')
  })

  it('allows at most six integer digits', () => {
    expect(type(['9', '9', '9', '9', '9', '9', '9'])).toBe('999999')
  })

  it('replaces a lone leading zero', () => {
    expect(type(['0', '7'])).toBe('7')
  })

  it('deletes the last character', () => {
    expect(type(['4', '2', 'del'])).toBe('4')
    expect(appendKey('', 'del')).toBe('')
  })
})

describe('keypadKeyFor', () => {
  it('maps keyboard keys to keypad keys', () => {
    expect(keypadKeyFor('7')).toBe('7')
    expect(keypadKeyFor(',')).toBe('.')
    expect(keypadKeyFor('Backspace')).toBe('del')
    expect(keypadKeyFor('a')).toBeNull()
  })
})
