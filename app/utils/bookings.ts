import type { Booking } from '../types'
import { nightsBetween, todayISO } from './dates'
import { hashString } from './random'

/** Upcoming = confirmed and not yet checked out. Everything else is history. */
export function splitBookings(bookings: Booking[], today = todayISO()) {
  const upcoming = bookings
    .filter((b) => b.status === 'confirmed' && b.checkOut >= today)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
  const past = bookings
    .filter((b) => !upcoming.includes(b))
    .map((b) => (b.status === 'confirmed' ? { ...b, status: 'completed' as const } : b))
    .sort((a, b) => b.checkIn.localeCompare(a.checkIn))
  return { upcoming, past }
}

/** Human-friendly booking reference, e.g. TN-7K3Q9P. */
export function bookingReference(seed: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let h = hashString(seed)
  let out = ''
  for (let i = 0; i < 6; i++) {
    out += alphabet[h % alphabet.length]
    // >>> 0 keeps the value an unsigned 32-bit integer (XOR can yield negatives).
    h = (Math.floor(h / alphabet.length) ^ hashString(out + seed)) >>> 0
  }
  return `TN-${out}`
}

export function travelStats(bookings: Booking[]) {
  const active = bookings.filter((b) => b.status !== 'cancelled')
  return {
    trips: active.length,
    nights: active.reduce((sum, b) => sum + nightsBetween(b.checkIn, b.checkOut), 0),
    destinations: new Set(active.map((b) => b.destinationName)).size,
    spent: Math.round(active.reduce((sum, b) => sum + b.price.total, 0)),
  }
}

/** Spend per month for the last `months` months ending at `today` (by check-in month). */
export function spendingByMonth(bookings: Booking[], months = 6, today = todayISO()) {
  const [y, m] = today.split('-').map(Number) as [number, number]
  const buckets: { key: string; label: string; total: number }[] = []
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(Date.UTC(y, m - 1 - i, 1))
    const key = date.toISOString().slice(0, 7)
    buckets.push({ key, label: new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(date), total: 0 })
  }
  for (const b of bookings) {
    if (b.status === 'cancelled') continue
    const bucket = buckets.find((x) => x.key === b.checkIn.slice(0, 7))
    if (bucket) bucket.total = Math.round(bucket.total + b.price.total)
  }
  return buckets
}
