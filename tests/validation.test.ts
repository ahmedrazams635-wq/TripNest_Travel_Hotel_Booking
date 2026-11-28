import { describe, expect, it } from 'vitest'
import { guestDetailsSchema, newsletterSchema, paymentSchema, profileSchema } from '../app/utils/validation'

describe('form schemas', () => {
  it('validates guest details', () => {
    expect(guestDetailsSchema.safeParse({ firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com', phone: '+44 7700 900000', country: 'United Kingdom' }).success).toBe(true)
    const bad = guestDetailsSchema.safeParse({ firstName: 'A', lastName: '', email: 'nope', phone: 'abc', country: '' })
    expect(bad.success).toBe(false)
    if (!bad.success) expect(Object.keys(bad.error.flatten().fieldErrors).sort()).toEqual(['country', 'email', 'firstName', 'lastName', 'phone'])
  })

  it('validates the simulated payment form', () => {
    const ok = paymentSchema.safeParse({ cardName: 'Ada Lovelace', cardNumber: '4242 4242 4242 4242', expiry: '12/39', cvc: '123', acceptTerms: true })
    expect(ok.success).toBe(true)
    if (ok.success) expect(ok.data.cardNumber).toBe('4242424242424242')
    expect(paymentSchema.safeParse({ cardName: 'Ada', cardNumber: '4242 4242 4242 4241', expiry: '12/39', cvc: '123', acceptTerms: true }).success).toBe(false)
    expect(paymentSchema.safeParse({ cardName: 'Ada', cardNumber: '4242 4242 4242 4242', expiry: '12/39', cvc: '123', acceptTerms: false }).success).toBe(false)
  })

  it('validates profile and newsletter forms', () => {
    expect(profileSchema.safeParse({ firstName: 'Al', lastName: 'Mo', email: 'a@b.co', phone: '0300 1234567', country: 'Pakistan' }).success).toBe(true)
    expect(newsletterSchema.safeParse({ email: 'not-an-email' }).success).toBe(false)
  })
})
