import type { AccommodationType, Hotel, PriceBreakdown, Room } from '../types'
import { hashString } from './random'
import { nightsBetween, stayNights } from './dates'

export const TAX_RATE = 0.12
export const SERVICE_FEE_PER_ROOM_NIGHT = 5
export const SERVICE_FEE_CAP = 60
export const LONG_STAY_NIGHTS = 7
export const LONG_STAY_PERCENT = 10

interface PromoRule {
  percent: number
  /** Restrict to these accommodation types (undefined = all). */
  types?: AccommodationType[]
  description: string
}

export const PROMO_CODES: Record<string, PromoRule> = {
  SUMMER25: { percent: 25, types: ['Resort', 'Villa'], description: 'Early-bird resorts & villas' },
  CITY15: { percent: 15, types: ['Boutique', 'Apartment', 'Hostel'], description: 'City break saver' },
  WELCOME10: { percent: 10, description: 'Welcome offer' },
}

export interface PromoResult {
  valid: boolean
  percent: number
  message: string
}

export function evaluatePromo(code: string, type: AccommodationType): PromoResult {
  const normalized = code.trim().toUpperCase()
  if (!normalized) return { valid: false, percent: 0, message: '' }
  const rule = PROMO_CODES[normalized]
  if (!rule) return { valid: false, percent: 0, message: 'This promo code is not recognised.' }
  if (rule.types && !rule.types.includes(type))
    return { valid: false, percent: 0, message: `${normalized} applies to ${rule.types.join(', ').toLowerCase()} stays only.` }
  return { valid: true, percent: rule.percent, message: `${rule.description}: ${rule.percent}% off applied.` }
}

/** Nightly price after the hotel's own deal – used for listing cards, sorting and filtering. */
export function effectiveNightly(hotel: Pick<Hotel, 'pricePerNight' | 'discountPercent'>): number {
  return Math.round(hotel.pricePerNight * (1 - (hotel.discountPercent ?? 0) / 100))
}

const round2 = (n: number) => Math.round(n * 100) / 100

/**
 * Builds the booking price breakdown.
 * Discounts do not stack: the single best of hotel deal, long-stay saving and promo code is applied.
 */
export function calculatePrice(input: {
  nightlyRate: number
  checkIn: string
  checkOut: string
  rooms: number
  hotelDiscountPercent?: number
  promoPercent?: number
}): PriceBreakdown {
  const nights = nightsBetween(input.checkIn, input.checkOut)
  const rooms = Math.max(1, input.rooms)
  const subtotal = round2(input.nightlyRate * nights * rooms)

  const candidates: { percent: number; label: string }[] = []
  if (input.hotelDiscountPercent) candidates.push({ percent: input.hotelDiscountPercent, label: `Hotel deal (−${input.hotelDiscountPercent}%)` })
  if (nights >= LONG_STAY_NIGHTS) candidates.push({ percent: LONG_STAY_PERCENT, label: `Long-stay saving (−${LONG_STAY_PERCENT}%)` })
  if (input.promoPercent) candidates.push({ percent: input.promoPercent, label: `Promo code (−${input.promoPercent}%)` })
  const best = candidates.sort((a, b) => b.percent - a.percent)[0]

  const discount = best ? round2(subtotal * (best.percent / 100)) : 0
  const taxes = round2((subtotal - discount) * TAX_RATE)
  const serviceFee = nights > 0 ? Math.min(SERVICE_FEE_CAP, SERVICE_FEE_PER_ROOM_NIGHT * nights * rooms) : 0
  const total = round2(subtotal - discount + taxes + serviceFee)

  return {
    nights,
    nightlyRate: input.nightlyRate,
    rooms,
    subtotal,
    discount,
    discountLabel: best?.label ?? null,
    taxes,
    serviceFee,
    total,
  }
}

/**
 * Simulated inventory: how many units of a room remain for every night of the stay.
 * Deterministic per room + date so the UI is consistent across renders.
 */
export function roomsLeft(room: Pick<Room, 'id' | 'units'>, checkIn: string, checkOut: string): number {
  const nights = stayNights(checkIn, checkOut)
  if (!nights.length) return room.units
  return Math.max(0, Math.min(...nights.map((night) => room.units - (hashString(`${room.id}:${night}`) % (room.units + 2)))))
}

/** Rooms needed so every guest has a bed (children count as guests). */
export function roomsNeeded(totalGuests: number, maxGuestsPerRoom: number): number {
  return Math.max(1, Math.ceil(totalGuests / Math.max(1, maxGuestsPerRoom)))
}
