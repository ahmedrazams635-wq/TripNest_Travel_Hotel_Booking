/**
 * Date helpers working on ISO calendar dates (YYYY-MM-DD) in UTC,
 * which keeps night counts stable regardless of the visitor's timezone.
 */

const DAY_MS = 86_400_000

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function parseISODate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  const date = new Date(Date.UTC(y, m - 1, d))
  // Reject overflowed dates such as 2026-02-31.
  return date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date : null
}

/** Today's calendar date in UTC – identical on server and client, so SSR output hydrates cleanly. */
export function todayISO(now: Date = new Date()): string {
  return toISODate(now)
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  if (!date) return iso
  return toISODate(new Date(date.getTime() + days * DAY_MS))
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = parseISODate(checkIn)
  const b = parseISODate(checkOut)
  if (!a || !b) return 0
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / DAY_MS))
}

/** Every night of a stay, as ISO dates (check-in inclusive, check-out exclusive). */
export function stayNights(checkIn: string, checkOut: string): string[] {
  const n = nightsBetween(checkIn, checkOut)
  return Array.from({ length: n }, (_, i) => addDays(checkIn, i))
}

export const MAX_STAY_NIGHTS = 30

export interface StayValidation {
  valid: boolean
  error: string | null
}

export function validateStayDates(checkIn: string, checkOut: string, today = todayISO()): StayValidation {
  if (!parseISODate(checkIn) || !parseISODate(checkOut)) return { valid: false, error: 'Please select check-in and check-out dates.' }
  if (checkIn < today) return { valid: false, error: 'Check-in cannot be in the past.' }
  const nights = nightsBetween(checkIn, checkOut)
  if (nights < 1) return { valid: false, error: 'Check-out must be after check-in.' }
  if (nights > MAX_STAY_NIGHTS) return { valid: false, error: `Stays are limited to ${MAX_STAY_NIGHTS} nights.` }
  return { valid: true, error: null }
}

/** Sensible default: a 3-night stay starting two weeks from today. */
export function defaultStay(today = todayISO()): { checkIn: string; checkOut: string } {
  const checkIn = addDays(today, 14)
  return { checkIn, checkOut: addDays(checkIn, 3) }
}
