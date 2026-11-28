import { describe, expect, it } from 'vitest'
import { calculatePrice, effectiveNightly, evaluatePromo, roomsLeft, roomsNeeded } from '../app/utils/pricing'

describe('calculatePrice', () => {
  it('builds a full breakdown without discounts', () => {
    const p = calculatePrice({ nightlyRate: 200, checkIn: '2026-12-01', checkOut: '2026-12-04', rooms: 1 })
    expect(p.nights).toBe(3)
    expect(p.subtotal).toBe(600)
    expect(p.discount).toBe(0)
    expect(p.discountLabel).toBeNull()
    expect(p.taxes).toBe(72) // 12%
    expect(p.serviceFee).toBe(15) // $5 × 3 nights
    expect(p.total).toBe(687)
  })

  it('multiplies by rooms and caps the service fee', () => {
    const p = calculatePrice({ nightlyRate: 100, checkIn: '2026-12-01', checkOut: '2026-12-08', rooms: 3 })
    expect(p.subtotal).toBe(2100)
    expect(p.serviceFee).toBe(60) // 5 × 7 × 3 = 105 → capped
  })

  it('applies only the single best discount', () => {
    const longStay = calculatePrice({ nightlyRate: 100, checkIn: '2026-12-01', checkOut: '2026-12-08', rooms: 1, hotelDiscountPercent: 5 })
    expect(longStay.discountLabel).toMatch(/Long-stay/)
    expect(longStay.discount).toBe(70)

    const promo = calculatePrice({ nightlyRate: 100, checkIn: '2026-12-01', checkOut: '2026-12-03', rooms: 1, hotelDiscountPercent: 15, promoPercent: 25 })
    expect(promo.discountLabel).toMatch(/Promo/)
    expect(promo.discount).toBe(50)
    expect(promo.taxes).toBe(18) // 12% of 150
    expect(promo.total).toBe(150 + 18 + 10)
  })

  it('returns zero totals for invalid date ranges', () => {
    const p = calculatePrice({ nightlyRate: 100, checkIn: '2026-12-03', checkOut: '2026-12-01', rooms: 1 })
    expect(p.nights).toBe(0)
    expect(p.total).toBe(0)
  })
})

describe('promo codes', () => {
  it('accepts valid codes case-insensitively', () => {
    expect(evaluatePromo(' welcome10 ', 'Hotel')).toMatchObject({ valid: true, percent: 10 })
    expect(evaluatePromo('SUMMER25', 'Villa')).toMatchObject({ valid: true, percent: 25 })
  })
  it('rejects unknown codes and wrong accommodation types', () => {
    expect(evaluatePromo('FREESTAY', 'Hotel').valid).toBe(false)
    expect(evaluatePromo('SUMMER25', 'Hostel').message).toMatch(/resort, villa/)
    expect(evaluatePromo('', 'Hotel')).toMatchObject({ valid: false, message: '' })
  })
})

describe('inventory helpers', () => {
  const room = { id: 'demo-room', units: 5 }
  it('is deterministic and never negative', () => {
    const a = roomsLeft(room, '2026-12-01', '2026-12-05')
    expect(roomsLeft(room, '2026-12-01', '2026-12-05')).toBe(a)
    expect(a).toBeGreaterThanOrEqual(0)
    expect(a).toBeLessThanOrEqual(5)
  })
  it('works out rooms needed for a party', () => {
    expect(roomsNeeded(5, 2)).toBe(3)
    expect(roomsNeeded(2, 4)).toBe(1)
    expect(roomsNeeded(0, 2)).toBe(1)
  })
  it('applies the hotel deal to listing prices', () => {
    expect(effectiveNightly({ pricePerNight: 200, discountPercent: 15 })).toBe(170)
    expect(effectiveNightly({ pricePerNight: 200 })).toBe(200)
  })
})
