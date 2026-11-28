import type {
  AccommodationType,
  AmenityKey,
  Destination,
  DestinationQuery,
  DestinationSort,
  Hotel,
  HotelQuery,
  HotelSort,
  Paginated,
  SearchSuggestion,
} from '../types'
import { normalizeText } from './format'
import { effectiveNightly } from './pricing'

export const DEFAULT_PAGE_SIZE = 9

const HOTEL_SORTS: HotelSort[] = ['recommended', 'price-asc', 'price-desc', 'rating-desc']
const DESTINATION_SORTS: DestinationSort[] = ['popularity', 'price-asc', 'price-desc', 'rating', 'name']
const ACCOMMODATION: AccommodationType[] = ['Hotel', 'Resort', 'Boutique', 'Villa', 'Apartment', 'Hostel']

/* ---------- Hotels ---------- */

export function matchesText(hotel: Hotel, text: string): boolean {
  const q = normalizeText(text)
  if (!q) return true
  return [hotel.name, hotel.destinationName, hotel.country, hotel.address].some((field) => normalizeText(field).includes(q))
}

function recommendedScore(h: Hotel): number {
  return h.rating + (h.featured ? 0.6 : 0) + (h.discountPercent ? 0.2 : 0) + Math.log10(h.reviewCount) * 0.1
}

/** Filters, sorts and paginates hotels. Shared by the mock API and unit tests. */
export function queryHotels(hotels: Hotel[], query: HotelQuery): Paginated<Hotel> {
  const page = Math.max(1, query.page ?? 1)
  const pageSize = Math.max(1, query.pageSize ?? DEFAULT_PAGE_SIZE)

  const filtered = hotels.filter((h) => {
    const price = effectiveNightly(h)
    if (query.destination && !matchesText(h, query.destination)) return false
    if (query.minPrice != null && price < query.minPrice) return false
    if (query.maxPrice != null && price > query.maxPrice) return false
    if (query.minRating != null && h.rating < query.minRating) return false
    if (query.types?.length && !query.types.includes(h.type)) return false
    if (query.amenities?.length && !query.amenities.every((a) => h.amenities.includes(a))) return false
    if (query.dealsOnly && !h.discountPercent) return false
    return true
  })

  const sorted = [...filtered]
  switch (query.sort ?? 'recommended') {
    case 'price-asc':
      sorted.sort((a, b) => effectiveNightly(a) - effectiveNightly(b))
      break
    case 'price-desc':
      sorted.sort((a, b) => effectiveNightly(b) - effectiveNightly(a))
      break
    case 'rating-desc':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      break
    default:
      sorted.sort((a, b) => recommendedScore(b) - recommendedScore(a))
  }

  // "Load more" semantics: return everything up to the requested page.
  const items = sorted.slice(0, page * pageSize)
  return { items, total: sorted.length, page, pageSize, hasMore: items.length < sorted.length }
}

/* ---------- Destinations ---------- */

export function queryDestinations(destinations: Destination[], query: DestinationQuery): Destination[] {
  const q = normalizeText(query.search ?? '')
  const result = destinations.filter((d) => {
    if (q && !normalizeText(`${d.name} ${d.country} ${d.tags.join(' ')}`).includes(q)) return false
    if (query.country && d.country !== query.country) return false
    if (query.region && d.region !== query.region) return false
    if (query.maxPrice != null && d.avgNightlyPrice > query.maxPrice) return false
    if (query.minPopularity != null && d.popularity < query.minPopularity) return false
    return true
  })
  const sort = query.sort ?? 'popularity'
  return result.sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.avgNightlyPrice - b.avgNightlyPrice
      case 'price-desc':
        return b.avgNightlyPrice - a.avgNightlyPrice
      case 'rating':
        return b.rating - a.rating
      case 'name':
        return a.name.localeCompare(b.name)
      default:
        return b.popularity - a.popularity
    }
  })
}

/* ---------- Suggestions ---------- */

export function getSuggestions(text: string, destinations: Destination[], hotels: Hotel[], limit = 7): SearchSuggestion[] {
  const q = normalizeText(text)
  if (!q) {
    return [...destinations]
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 5)
      .map((d) => ({ kind: 'destination', label: d.name, sublabel: `${d.country} · Popular`, value: d.name }))
  }

  const rank = (value: string) => {
    const v = normalizeText(value)
    if (v.startsWith(q)) return 0
    if (v.split(/\s+/).some((w) => w.startsWith(q))) return 1
    return v.includes(q) ? 2 : -1
  }

  const dest = destinations
    .map((d) => ({ d, r: rank(d.name) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r || b.d.popularity - a.d.popularity)
    .map(({ d }): SearchSuggestion => ({
      kind: 'destination',
      label: d.name,
      sublabel: `${d.country} · ${hotels.filter((h) => h.destinationId === d.id).length} stays`,
      value: d.name,
    }))

  const countries = [...new Set(destinations.map((d) => d.country))]
    .filter((c) => rank(c) >= 0 && !destinations.some((d) => d.name === c && rank(d.name) >= 0))
    .map((c): SearchSuggestion => ({ kind: 'country', label: c, sublabel: 'Country', value: c }))

  const hotelMatches = hotels
    .map((h) => ({ h, r: rank(h.name) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r || b.h.rating - a.h.rating)
    .map(({ h }): SearchSuggestion => ({
      kind: 'hotel',
      label: h.name,
      sublabel: `${h.type} · ${h.destinationName}`,
      value: h.destinationName,
      to: `/hotels/${h.slug}`,
    }))

  return [...dest, ...countries, ...hotelMatches].slice(0, limit)
}

/* ---------- URL <-> query mapping ---------- */

type RouteQuery = Record<string, string | null | undefined | (string | null)[]>

function first(value: RouteQuery[string]): string | undefined {
  const v = Array.isArray(value) ? value[0] : value
  return v == null || v === '' ? undefined : v
}

function num(value: RouteQuery[string]): number | undefined {
  const v = first(value)
  if (v == null) return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

function list(value: RouteQuery[string]): string[] {
  return (first(value) ?? '').split(',').map((s) => s.trim()).filter(Boolean)
}

export function hotelQueryFromRoute(q: RouteQuery): HotelQuery {
  const sort = first(q.sort) as HotelSort | undefined
  return {
    destination: first(q.destination),
    minPrice: num(q.minPrice),
    maxPrice: num(q.maxPrice),
    minRating: num(q.rating),
    amenities: list(q.amenities) as AmenityKey[],
    types: list(q.types).filter((t): t is AccommodationType => ACCOMMODATION.includes(t as AccommodationType)),
    dealsOnly: first(q.deals) === '1',
    sort: sort && HOTEL_SORTS.includes(sort) ? sort : 'recommended',
  }
}

export function hotelQueryToRoute(query: HotelQuery): Record<string, string> {
  const out: Record<string, string> = {}
  if (query.destination) out.destination = query.destination
  if (query.minPrice != null) out.minPrice = String(query.minPrice)
  if (query.maxPrice != null) out.maxPrice = String(query.maxPrice)
  if (query.minRating != null) out.rating = String(query.minRating)
  if (query.amenities?.length) out.amenities = query.amenities.join(',')
  if (query.types?.length) out.types = query.types.join(',')
  if (query.dealsOnly) out.deals = '1'
  if (query.sort && query.sort !== 'recommended') out.sort = query.sort
  return out
}

export function destinationQueryFromRoute(q: RouteQuery): DestinationQuery {
  const sort = first(q.sort) as DestinationSort | undefined
  return {
    search: first(q.q) ?? '',
    country: first(q.country) ?? '',
    region: (first(q.region) ?? '') as DestinationQuery['region'],
    maxPrice: num(q.maxPrice),
    minPopularity: num(q.popularity),
    sort: sort && DESTINATION_SORTS.includes(sort) ? sort : 'popularity',
  }
}

export function destinationQueryToRoute(query: DestinationQuery): Record<string, string> {
  const out: Record<string, string> = {}
  if (query.search) out.q = query.search
  if (query.country) out.country = query.country
  if (query.region) out.region = query.region
  if (query.maxPrice != null) out.maxPrice = String(query.maxPrice)
  if (query.minPopularity != null) out.popularity = String(query.minPopularity)
  if (query.sort && query.sort !== 'popularity') out.sort = query.sort
  return out
}

/** Number of active filters (excluding text search and sort) – drives the filter badge. */
export function countActiveHotelFilters(q: HotelQuery): number {
  return (
    (q.minPrice != null || q.maxPrice != null ? 1 : 0) +
    (q.minRating != null ? 1 : 0) +
    (q.amenities?.length ?? 0) +
    (q.types?.length ?? 0) +
    (q.dealsOnly ? 1 : 0)
  )
}
