import type {
  Destination,
  DestinationQuery,
  Hotel,
  HotelQuery,
  Offer,
  Paginated,
  SearchSuggestion,
  Testimonial,
  TravelPackage,
} from '../types'
import { DESTINATIONS } from '../data/destinations'
import { HOTELS } from '../data/hotels'
import { OFFERS, PACKAGES, TESTIMONIALS } from '../data/content'
import { getSuggestions, queryDestinations, queryHotels } from '../utils/search'
import { ApiError, request } from './apiClient'

/** Read-only catalogue endpoints: destinations, hotels, packages and marketing content. */

export const destinationService = {
  list(query: DestinationQuery = {}): Promise<Destination[]> {
    return request('/destinations', () => queryDestinations(DESTINATIONS, query), { query: { ...query } })
  },

  getBySlug(slug: string): Promise<Destination> {
    return request(`/destinations/${slug}`, () => {
      const destination = DESTINATIONS.find((d) => d.slug === slug)
      if (!destination) throw new ApiError('Destination not found', 404)
      return destination
    })
  },

  popular(limit = 6): Promise<Destination[]> {
    return request('/destinations/popular', () => queryDestinations(DESTINATIONS, { sort: 'popularity' }).slice(0, limit), {
      query: { limit },
    })
  },
}

export const hotelService = {
  search(query: HotelQuery): Promise<Paginated<Hotel>> {
    return request('/hotels', () => queryHotels(HOTELS, query), { query: { ...query } })
  },

  getBySlug(slug: string): Promise<Hotel> {
    return request(`/hotels/${slug}`, () => {
      const hotel = HOTELS.find((h) => h.slug === slug)
      if (!hotel) throw new ApiError('Hotel not found', 404)
      return hotel
    })
  },

  getByIds(ids: string[]): Promise<Hotel[]> {
    return request('/hotels/batch', () => HOTELS.filter((h) => ids.includes(h.id)), { query: { ids } })
  },

  featured(limit = 6): Promise<Hotel[]> {
    return request('/hotels/featured', () => queryHotels(HOTELS.filter((h) => h.featured), { sort: 'rating-desc' }).items.slice(0, limit), {
      query: { limit },
    })
  },

  byDestination(destinationId: string): Promise<Hotel[]> {
    return request(`/destinations/${destinationId}/hotels`, () =>
      HOTELS.filter((h) => h.destinationId === destinationId).sort((a, b) => b.rating - a.rating),
    )
  },

  /** Same destination first, then same accommodation type elsewhere. */
  related(hotel: Hotel, limit = 3): Promise<Hotel[]> {
    return request(`/hotels/${hotel.slug}/related`, () => {
      const others = HOTELS.filter((h) => h.id !== hotel.id)
      const sameDest = others.filter((h) => h.destinationId === hotel.destinationId)
      const sameType = others.filter((h) => h.destinationId !== hotel.destinationId && h.type === hotel.type)
      return [...sameDest, ...sameType].slice(0, limit)
    })
  },
}

export const contentService = {
  packages(): Promise<TravelPackage[]> {
    return request('/packages', () => PACKAGES)
  },
  offers(): Promise<Offer[]> {
    return request('/offers', () => OFFERS)
  },
  testimonials(): Promise<Testimonial[]> {
    return request('/testimonials', () => TESTIMONIALS)
  },
}

/** Suggestions are computed synchronously for instant feedback while typing. */
export function suggest(text: string, limit?: number): SearchSuggestion[] {
  return getSuggestions(text, DESTINATIONS, HOTELS, limit)
}
