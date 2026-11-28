import type { Booking } from '../types'
import { addDays, todayISO } from '../utils/dates'
import { bookingReference } from '../utils/bookings'
import { calculatePrice } from '../utils/pricing'
import { DEFAULT_PROFILE } from './content'
import { HOTELS } from './hotels'

/**
 * Demo booking history so the dashboard is populated on first visit.
 * Dates are relative to "today" so there is always one upcoming and a few past trips.
 */
export function createSeedBookings(today = todayISO()): Booking[] {
  const plan: { slug: string; offset: number; nights: number; roomIndex: number; status: Booking['status'] }[] = [
    { slug: 'alfama-fado-house', offset: 35, nights: 4, roomIndex: 1, status: 'confirmed' },
    { slug: 'hanami-ryokan-gion', offset: -60, nights: 5, roomIndex: 0, status: 'completed' },
    { slug: 'riad-dar-zellige', offset: -120, nights: 3, roomIndex: 2, status: 'completed' },
    { slug: 'marina-skyline-tower', offset: -160, nights: 2, roomIndex: 0, status: 'cancelled' },
  ]

  return plan.flatMap((p, i) => {
    const hotel = HOTELS.find((h) => h.slug === p.slug)
    const room = hotel?.rooms[p.roomIndex]
    if (!hotel || !room) return []
    const checkIn = addDays(today, p.offset)
    const checkOut = addDays(checkIn, p.nights)
    const createdAt = addDays(checkIn, -30)
    const booking: Booking = {
      id: `seed-${i + 1}`,
      reference: bookingReference(`seed-${p.slug}`),
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelSlug: hotel.slug,
      hotelImage: hotel.images[0]!,
      destinationName: hotel.destinationName,
      roomName: room.name,
      checkIn,
      checkOut,
      guests: { adults: 2, children: 0 },
      rooms: 1,
      price: calculatePrice({ nightlyRate: room.pricePerNight, checkIn, checkOut, rooms: 1, hotelDiscountPercent: hotel.discountPercent }),
      guest: {
        firstName: DEFAULT_PROFILE.firstName,
        lastName: DEFAULT_PROFILE.lastName,
        email: DEFAULT_PROFILE.email,
        phone: DEFAULT_PROFILE.phone,
        country: DEFAULT_PROFILE.country,
      },
      status: p.status,
      createdAt: `${createdAt}T10:00:00.000Z`,
      paymentLast4: '4242',
    }
    return [booking]
  })
}
