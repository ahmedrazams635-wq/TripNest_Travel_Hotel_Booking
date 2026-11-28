import { describe, expect, it } from 'vitest'
import { DESTINATIONS } from '../app/data/destinations'
import { HOTELS } from '../app/data/hotels'
import { effectiveNightly } from '../app/utils/pricing'
import {
  countActiveHotelFilters,
  destinationQueryFromRoute,
  destinationQueryToRoute,
  getSuggestions,
  hotelQueryFromRoute,
  hotelQueryToRoute,
  queryDestinations,
  queryHotels,
} from '../app/utils/search'

describe('queryHotels', () => {
  it('searches by destination, country and hotel name (accent-insensitive)', () => {
    expect(queryHotels(HOTELS, { destination: 'kyoto' }).total).toBe(3)
    expect(queryHotels(HOTELS, { destination: 'Italy' }).items.every((h) => h.country === 'Italy')).toBe(true)
    expect(queryHotels(HOTELS, { destination: 'hotel montmartre' }).items[0]?.name).toBe('Hôtel Montmartre Atelier')
  })

  it('filters by price, rating, type, amenities and deals', () => {
    const r = queryHotels(HOTELS, { minPrice: 100, maxPrice: 300, minRating: 9, types: ['Boutique'], amenities: ['breakfast'], pageSize: 100 })
    expect(r.total).toBeGreaterThan(0)
    for (const h of r.items) {
      expect(effectiveNightly(h)).toBeGreaterThanOrEqual(100)
      expect(effectiveNightly(h)).toBeLessThanOrEqual(300)
      expect(h.rating).toBeGreaterThanOrEqual(9)
      expect(h.type).toBe('Boutique')
      expect(h.amenities).toContain('breakfast')
    }
    expect(queryHotels(HOTELS, { dealsOnly: true, pageSize: 100 }).items.every((h) => !!h.discountPercent)).toBe(true)
  })

  it('sorts by price and rating', () => {
    const asc = queryHotels(HOTELS, { sort: 'price-asc', pageSize: 100 }).items.map(effectiveNightly)
    expect(asc).toEqual([...asc].sort((a, b) => a - b))
    const desc = queryHotels(HOTELS, { sort: 'price-desc', pageSize: 100 }).items.map(effectiveNightly)
    expect(desc).toEqual([...desc].sort((a, b) => b - a))
    const rating = queryHotels(HOTELS, { sort: 'rating-desc', pageSize: 100 }).items.map((h) => h.rating)
    expect(rating).toEqual([...rating].sort((a, b) => b - a))
  })

  it('paginates with load-more semantics', () => {
    const p1 = queryHotels(HOTELS, { pageSize: 9, page: 1 })
    const p2 = queryHotels(HOTELS, { pageSize: 9, page: 2 })
    expect(p1.items).toHaveLength(9)
    expect(p2.items).toHaveLength(18)
    expect(p2.items.slice(0, 9)).toEqual(p1.items)
    const last = queryHotels(HOTELS, { pageSize: 9, page: 4 })
    expect(last.items).toHaveLength(HOTELS.length)
    expect(last.hasMore).toBe(false)
  })

  it('returns an empty result when nothing matches', () => {
    const r = queryHotels(HOTELS, { destination: 'Atlantis' })
    expect(r.total).toBe(0)
    expect(r.hasMore).toBe(false)
  })
})

describe('queryDestinations', () => {
  it('filters by search, country, region, budget and popularity', () => {
    expect(queryDestinations(DESTINATIONS, { search: 'beach' }).length).toBeGreaterThan(2)
    expect(queryDestinations(DESTINATIONS, { country: 'Japan' }).map((d) => d.name)).toEqual(['Kyoto'])
    expect(queryDestinations(DESTINATIONS, { region: 'Europe' }).every((d) => d.region === 'Europe')).toBe(true)
    expect(queryDestinations(DESTINATIONS, { maxPrice: 150 }).every((d) => d.avgNightlyPrice <= 150)).toBe(true)
    expect(queryDestinations(DESTINATIONS, { minPopularity: 95 }).every((d) => d.popularity >= 95)).toBe(true)
  })
  it('sorts', () => {
    const names = queryDestinations(DESTINATIONS, { sort: 'name' }).map((d) => d.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
    expect(queryDestinations(DESTINATIONS, {})[0]?.name).toBe('Paris') // most popular by default
  })
})

describe('suggestions', () => {
  it('shows popular destinations for an empty query', () => {
    const s = getSuggestions('', DESTINATIONS, HOTELS)
    expect(s).toHaveLength(5)
    expect(s.every((x) => x.kind === 'destination')).toBe(true)
  })
  it('ranks prefix matches first and includes hotels with direct links', () => {
    const s = getSuggestions('ba', DESTINATIONS, HOTELS)
    expect(s[0]?.label).toBe('Bali')
    const hotel = getSuggestions('riad', DESTINATIONS, HOTELS).find((x) => x.kind === 'hotel')
    expect(hotel?.to).toBe('/hotels/riad-dar-zellige')
  })
  it('suggests countries that are not also destination names', () => {
    const s = getSuggestions('portugal', DESTINATIONS, HOTELS)
    expect(s.some((x) => x.kind === 'country' && x.label === 'Portugal')).toBe(true)
    const m = getSuggestions('maldives', DESTINATIONS, HOTELS)
    expect(m.filter((x) => x.label === 'Maldives')).toHaveLength(1)
  })
})

describe('URL mapping', () => {
  it('round-trips hotel queries', () => {
    const q = hotelQueryFromRoute({ destination: 'Bali', minPrice: '100', rating: '9', amenities: 'pool,spa', types: 'Villa,Nonsense', deals: '1', sort: 'price-asc' })
    expect(q).toMatchObject({ destination: 'Bali', minPrice: 100, minRating: 9, amenities: ['pool', 'spa'], types: ['Villa'], dealsOnly: true, sort: 'price-asc' })
    expect(hotelQueryToRoute(q)).toEqual({ destination: 'Bali', minPrice: '100', rating: '9', amenities: 'pool,spa', types: 'Villa', deals: '1', sort: 'price-asc' })
    expect(countActiveHotelFilters(q)).toBe(6)
  })
  it('falls back to safe defaults for bad input', () => {
    const q = hotelQueryFromRoute({ sort: 'cheapest', minPrice: 'abc' })
    expect(q.sort).toBe('recommended')
    expect(q.minPrice).toBeUndefined()
    expect(hotelQueryToRoute(q)).toEqual({})
  })
  it('round-trips destination queries', () => {
    const q = destinationQueryFromRoute({ q: 'sun', country: 'Greece', popularity: '90', sort: 'rating' })
    expect(destinationQueryToRoute(q)).toEqual({ q: 'sun', country: 'Greece', popularity: '90', sort: 'rating' })
  })
})
