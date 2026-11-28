import { beforeEach, describe, expect, it } from 'vitest'
import { DESTINATIONS } from '../app/data/destinations'
import { HOTELS } from '../app/data/hotels'
import { configureApi } from '../app/services/apiClient'
import { bookingService } from '../app/services/bookingService'
import { destinationService, hotelService, suggest } from '../app/services/catalogService'
import { addDays, todayISO } from '../app/utils/dates'
import { roomsLeft } from '../app/utils/pricing'

const guest = { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com', phone: '+44 7700 900000', country: 'United Kingdom' }

/** Finds a room + dates with enough inventory so booking tests are deterministic. */
function availableStay(rooms = 1) {
  for (const hotel of HOTELS) {
    for (const room of hotel.rooms) {
      for (let offset = 20; offset < 60; offset++) {
        const checkIn = addDays(todayISO(), offset)
        const checkOut = addDays(checkIn, 3)
        if (roomsLeft(room, checkIn, checkOut) >= rooms && room.maxGuests >= 2) return { hotel, room, checkIn, checkOut }
      }
    }
  }
  throw new Error('no availability in mock data')
}

describe('mock API services', () => {
  beforeEach(() => configureApi({ useMock: true, latencyMs: 0, failRate: 0 }))

  it('loads catalogue data and returns copies (the mock DB cannot be mutated)', async () => {
    const hotel = await hotelService.getBySlug('riad-dar-zellige')
    hotel.name = 'Changed'
    expect((await hotelService.getBySlug('riad-dar-zellige')).name).toBe('Riad Dar Zellige')
    expect((await destinationService.popular(3)).map((d) => d.slug)).toEqual(['paris', 'new-york', 'santorini'])
  })

  it('rejects unknown slugs with a 404 ApiError', async () => {
    await expect(hotelService.getBySlug('nope')).rejects.toMatchObject({ status: 404 })
    await expect(destinationService.getBySlug('nope')).rejects.toMatchObject({ status: 404 })
  })

  it('surfaces simulated failures for error-state testing', async () => {
    configureApi({ failRate: 1 })
    await expect(hotelService.featured()).rejects.toMatchObject({ status: 503 })
  })

  it('returns related hotels from the same destination first', async () => {
    const hotel = HOTELS.find((h) => h.slug === 'oia-blue-horizon-hotel')!
    const related = await hotelService.related(hotel, 3)
    expect(related.slice(0, 2).every((h) => h.destinationId === hotel.destinationId)).toBe(true)
    expect(related.some((h) => h.id === hotel.id)).toBe(false)
  })

  it('creates a confirmed booking with a server-side price', async () => {
    const { hotel, room, checkIn, checkOut } = availableStay()
    const booking = await bookingService.create({
      stay: { hotelId: hotel.id, roomId: room.id, checkIn, checkOut, guests: { adults: 2, children: 0 }, rooms: 1 },
      guest,
      promoCode: 'WELCOME10',
      paymentLast4: '4242',
    })
    expect(booking.status).toBe('confirmed')
    expect(booking.reference).toMatch(/^TN-/)
    expect(booking.price.nights).toBe(3)
    expect(booking.price.total).toBeGreaterThan(0)
  })

  it('refuses bookings that exceed room capacity or use past dates', async () => {
    const { hotel, room, checkIn, checkOut } = availableStay()
    await expect(
      bookingService.create({ stay: { hotelId: hotel.id, roomId: room.id, checkIn, checkOut, guests: { adults: room.maxGuests + 1, children: 0 }, rooms: 1 }, guest, paymentLast4: '4242' }),
    ).rejects.toMatchObject({ status: 422 })
    await expect(
      bookingService.create({ stay: { hotelId: hotel.id, roomId: room.id, checkIn: '2020-01-01', checkOut: '2020-01-03', guests: { adults: 1, children: 0 }, rooms: 1 }, guest, paymentLast4: '4242' }),
    ).rejects.toMatchObject({ status: 422 })
  })

  it('only cancels confirmed bookings', async () => {
    const { hotel, room, checkIn, checkOut } = availableStay()
    const booking = await bookingService.create({ stay: { hotelId: hotel.id, roomId: room.id, checkIn, checkOut, guests: { adults: 1, children: 0 }, rooms: 1 }, guest, paymentLast4: '4242' })
    const cancelled = await bookingService.cancel(booking)
    expect(cancelled.status).toBe('cancelled')
    await expect(bookingService.cancel(cancelled)).rejects.toMatchObject({ status: 422 })
  })

  it('suggests synchronously', () => {
    expect(suggest('lis')[0]?.label).toBe('Lisbon')
  })
})

describe('mock data integrity', () => {
  it('has unique ids/slugs and valid references', () => {
    const ids = new Set(HOTELS.map((h) => h.id))
    const slugs = new Set(HOTELS.map((h) => h.slug))
    expect(ids.size).toBe(HOTELS.length)
    expect(slugs.size).toBe(HOTELS.length)
    expect(new Set(DESTINATIONS.map((d) => d.slug)).size).toBe(DESTINATIONS.length)
    for (const h of HOTELS) {
      expect(DESTINATIONS.some((d) => d.id === h.destinationId)).toBe(true)
      expect(h.rooms.length).toBe(3)
      expect(h.reviews.length).toBeGreaterThanOrEqual(6)
      expect(h.images.length).toBeGreaterThanOrEqual(5)
      expect(h.pricePerNight).toBe(Math.min(...h.rooms.map((r) => r.pricePerNight)))
    }
  })
  it('gives every destination exactly three hotels', () => {
    for (const d of DESTINATIONS) expect(HOTELS.filter((h) => h.destinationId === d.id)).toHaveLength(3)
  })
})
