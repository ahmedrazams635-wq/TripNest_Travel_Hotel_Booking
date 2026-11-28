/** Presentation helpers (pure, framework-free). */

export function slugify(input: string): string {
  return normalizeText(input)
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Lower-case and strip accents so “Hôtel” matches “hotel”. */
export function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

const currencyWhole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const currencyCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatCurrency(amount: number, withCents = false): string {
  return (withCents ? currencyCents : currencyWhole).format(amount)
}

/** Formats a YYYY-MM-DD string without timezone drift. */
export function formatDate(iso: string, style: 'short' | 'medium' | 'long' = 'medium'): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  const date = new Date(Date.UTC(y, m - 1, d))
  const options: Intl.DateTimeFormatOptions =
    style === 'short'
      ? { day: 'numeric', month: 'short', timeZone: 'UTC' }
      : style === 'long'
        ? { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }
        : { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }
  return new Intl.DateTimeFormat('en-GB', options).format(date)
}

export function formatDateRange(checkIn: string, checkOut: string): string {
  return `${formatDate(checkIn, 'short')} – ${formatDate(checkOut)}`
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function ratingLabel(score: number): string {
  if (score >= 9.5) return 'Exceptional'
  if (score >= 9) return 'Superb'
  if (score >= 8.5) return 'Excellent'
  if (score >= 8) return 'Very good'
  if (score >= 7) return 'Good'
  return 'Pleasant'
}

export function guestsLabel(adults: number, children: number): string {
  const parts = [pluralize(adults, 'adult')]
  if (children > 0) parts.push(pluralize(children, 'child', 'children'))
  return parts.join(', ')
}
