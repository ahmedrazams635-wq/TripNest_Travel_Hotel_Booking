import type { Booking, GuestDetails, Hotel, StaySelection } from '../types'
import { HOTELS } from '../data/hotels'
import { bookingReference } from '../utils/bookings'
import { validateStayDates } from '../utils/dates'
import { calculatePrice, evaluatePromo, roomsLeft } from '../utils/pricing'
import { ApiError, request } from './apiClient'

export interface CreateBookingInput {
  stay: StaySelection
  guest: GuestDetails
  promoCode?: string
  /** Only the last 4 digits ever leave the payment form. */
  paymentLast4: string
}

function resolve(stay: StaySelection): { hotel: Hotel; room: Hotel['rooms'][number] } {
  const hotel = HOTELS.find((h) => h.id === stay.hotelId)
  const room = hotel?.rooms.find((r) => r.id === stay.roomId)
  if (!hotel || !room) throw new ApiError('The selected room is no longer available.', 404)
  return { hotel, room }
}

/**
 * Simulated booking endpoint. Re-validates everything server-side style
 * (dates, capacity, inventory, price) rather than trusting the client.
 */
export const bookingService = {
  create(input: CreateBookingInput): Promise<Booking> {
    return request(
      '/bookings',
      () => {
        const { hotel, room } = resolve(input.stay)
        const dates = validateStayDates(input.stay.checkIn, input.stay.checkOut)
        if (!dates.valid) throw new ApiError(dates.error ?? 'Invalid dates', 422)

        const totalGuests = input.stay.guests.adults + input.stay.guests.children
        if (totalGuests > room.maxGuests * input.stay.rooms)
          throw new ApiError(`${room.name} sleeps ${room.maxGuests} per room – add another room.`, 422)
        if (roomsLeft(room, input.stay.checkIn, input.stay.checkOut) < input.stay.rooms)
          throw new ApiError('Sorry, those rooms just sold out for your dates.', 409)

        const promo = input.promoCode ? evaluatePromo(input.promoCode, hotel.type) : null
        const now = new Date().toISOString()
        return {
          id: `bk-${Date.now().toString(36)}`,
          reference: bookingReference(`${hotel.id}-${room.id}-${now}`),
          hotelId: hotel.id,
          hotelName: hotel.name,
          hotelSlug: hotel.slug,
          hotelImage: hotel.images[0]!,
          destinationName: hotel.destinationName,
          roomName: room.name,
          checkIn: input.stay.checkIn,
          checkOut: input.stay.checkOut,
          guests: input.stay.guests,
          rooms: input.stay.rooms,
          price: calculatePrice({
            nightlyRate: room.pricePerNight,
            checkIn: input.stay.checkIn,
            checkOut: input.stay.checkOut,
            rooms: input.stay.rooms,
            hotelDiscountPercent: hotel.discountPercent,
            promoPercent: promo?.valid ? promo.percent : undefined,
          }),
          guest: input.guest,
          status: 'confirmed',
          createdAt: now,
          paymentLast4: input.paymentLast4,
        } satisfies Booking
      },
      { method: 'POST', body: input },
    )
  },

  cancel(booking: Booking): Promise<Booking> {
    return request(
      `/bookings/${booking.id}/cancel`,
      () => {
        if (booking.status !== 'confirmed') throw new ApiError('Only upcoming bookings can be cancelled.', 422)
        return { ...booking, status: 'cancelled' as const }
      },
      { method: 'POST' },
    )
  },
}
