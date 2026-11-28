import { describe, expect, it } from 'vitest'
import { expiryInFuture, formatCardNumber, formatExpiry, luhnValid } from '../app/utils/card'

describe('card helpers (simulated checkout)', () => {
  it('validates card numbers with the Luhn checksum', () => {
    expect(luhnValid('4242424242424242')).toBe(true)
    expect(luhnValid('4242424242424241')).toBe(false)
    expect(luhnValid('')).toBe(false)
  })
  it('checks expiry dates against the current month', () => {
    const now = new Date(2026, 10, 18) // Nov 2026
    expect(expiryInFuture('11/26', now)).toBe(true)
    expect(expiryInFuture('10/26', now)).toBe(false)
    expect(expiryInFuture('01/30', now)).toBe(true)
    expect(expiryInFuture('13/30', now)).toBe(false)
    expect(expiryInFuture('1/30', now)).toBe(false)
  })
  it('formats input as the user types', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242')
    expect(formatCardNumber('4242-4242 42abc')).toBe('4242 4242 42')
    expect(formatCardNumber('42424242424242429999')).toBe('4242 4242 4242 4242')
    expect(formatExpiry('1228')).toBe('12/28')
    expect(formatExpiry('1')).toBe('1')
  })
})
