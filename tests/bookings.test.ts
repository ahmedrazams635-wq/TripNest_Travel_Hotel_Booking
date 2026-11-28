import { describe, expect, it } from 'vitest'
import { createSeedBookings } from '../app/data/seedBookings'
import { bookingReference, spendingByMonth, splitBookings, travelStats } from '../app/utils/bookings'

const TODAY = '2026-11-18'

describe('booking helpers', () => {
  const seed = createSeedBookings(TODAY)

  it('seeds one upcoming and three past bookings relative to today', () => {
    const { upcoming, past } = splitBookings(seed, TODAY)
    expect(upcoming).toHaveLength(1)
    expect(past).toHaveLength(3)
    expect(upcoming[0]!.checkIn > TODAY).toBe(true)
    expect(past.map((b) => b.status)).toEqual(['completed', 'completed', 'cancelled'])
  })

  it('moves confirmed stays that have ended into history as completed', () => {
    const ended = { ...seed[0]!, checkIn: '2026-10-01', checkOut: '2026-10-03', status: 'confirmed' as const }
    const { upcoming, past } = splitBookings([ended], TODAY)
    expect(upcoming).toHaveLength(0)
    expect(past[0]!.status).toBe('completed')
  })

  it('creates stable TN- references', () => {
    expect(bookingReference('abc')).toMatch(/^TN-[A-Z2-9]{6}$/)
    expect(bookingReference('abc')).toBe(bookingReference('abc'))
    expect(bookingReference('abc')).not.toBe(bookingReference('abd'))
  })

  it('excludes cancelled trips from stats and spending', () => {
    const stats = travelStats(seed)
    expect(stats.trips).toBe(3)
    expect(stats.nights).toBe(4 + 5 + 3)
    const months = spendingByMonth(seed, 6, TODAY)
    expect(months).toHaveLength(6)
    expect(months.at(-1)!.key).toBe('2026-11')
    const counted = seed.filter((b) => b.status !== 'cancelled' && months.some((m) => m.key === b.checkIn.slice(0, 7)))
    expect(months.reduce((s, m) => s + m.total, 0)).toBe(counted.reduce((s, b) => s + Math.round(b.price.total), 0))
  })
})
