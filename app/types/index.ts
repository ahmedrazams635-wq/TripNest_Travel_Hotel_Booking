/**
 * Domain model for TripNest.
 * These types are shared by the mock data, the API service layer, stores and UI.
 * They intentionally mirror what a REST backend would return so the mock layer can be swapped out.
 */

export type Region = 'Europe' | 'Asia' | 'Middle East' | 'Africa' | 'Americas' | 'Oceania'

export interface TravelInfo {
  bestTime: string
  currency: string
  language: string
  timezone: string
  avgTempC: number
  flightHoursFromLondon: number
}

export interface Destination {
  id: string
  slug: string
  name: string
  country: string
  region: Region
  tagline: string
  description: string
  heroImage: string
  gallery: string[]
  highlights: { title: string; description: string }[]
  tags: string[]
  /** Average nightly hotel price in USD (used for filtering). */
  avgNightlyPrice: number
  /** 0–100 popularity index. */
  popularity: number
  rating: number
  coordinates: { lat: number; lng: number }
  travelInfo: TravelInfo
}

export type AccommodationType = 'Hotel' | 'Resort' | 'Boutique' | 'Villa' | 'Apartment' | 'Hostel'

export type AmenityKey =
  | 'wifi'
  | 'pool'
  | 'spa'
  | 'gym'
  | 'restaurant'
  | 'bar'
  | 'parking'
  | 'airport-shuttle'
  | 'beach'
  | 'pet-friendly'
  | 'air-conditioning'
  | 'breakfast'
  | 'family-rooms'
  | 'room-service'
  | 'kitchen'

export interface Amenity {
  key: AmenityKey
  label: string
}

export interface Room {
  id: string
  name: string
  description: string
  image: string
  pricePerNight: number
  maxGuests: number
  beds: string
  sizeSqm: number
  /** Number of identical units the property holds. */
  units: number
  perks: string[]
  refundable: boolean
}

export interface Review {
  id: string
  author: string
  country: string
  rating: number
  title: string
  comment: string
  date: string // ISO date
  tripType: 'Couple' | 'Family' | 'Solo' | 'Business' | 'Friends'
}

export interface Hotel {
  id: string
  slug: string
  name: string
  destinationId: string
  destinationName: string
  country: string
  type: AccommodationType
  stars: 3 | 4 | 5
  rating: number // guest score 0–10
  reviewCount: number
  pricePerNight: number // lowest available room
  /** Optional deal: % off the nightly price. */
  discountPercent?: number
  shortDescription: string
  description: string
  images: string[]
  amenities: AmenityKey[]
  address: string
  coordinates: { lat: number; lng: number }
  nearby: { name: string; distance: string }[]
  checkInTime: string
  checkOutTime: string
  rooms: Room[]
  reviews: Review[]
  featured?: boolean
}

export interface TravelPackage {
  id: string
  title: string
  destinationId: string
  destinationName: string
  image: string
  nights: number
  pricePerPerson: number
  rating: number
  includes: string[]
  itinerary: { day: string; title: string }[]
  badge?: string
}

export interface Offer {
  id: string
  title: string
  description: string
  code: string
  discountPercent: number
  image: string
  validUntil: string
  /** Query string applied to /hotels when the offer is opened. */
  query: Record<string, string>
}

export interface Testimonial {
  id: string
  name: string
  location: string
  avatarInitials: string
  quote: string
  trip: string
  rating: number
}

/* ---------- Querying ---------- */

export type HotelSort = 'recommended' | 'price-asc' | 'price-desc' | 'rating-desc'

export interface HotelQuery {
  destination?: string // free text (destination/city/country/hotel name)
  minPrice?: number
  maxPrice?: number
  minRating?: number // guest score
  amenities?: AmenityKey[]
  types?: AccommodationType[]
  dealsOnly?: boolean
  sort?: HotelSort
  page?: number
  pageSize?: number
}

export type DestinationSort = 'popularity' | 'price-asc' | 'price-desc' | 'rating' | 'name'

export interface DestinationQuery {
  search?: string
  country?: string
  region?: Region | ''
  maxPrice?: number
  minPopularity?: number
  sort?: DestinationSort
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export type SuggestionKind = 'destination' | 'country' | 'hotel'

export interface SearchSuggestion {
  kind: SuggestionKind
  label: string
  sublabel: string
  /** Value placed in the search input when selected. */
  value: string
  /** Optional direct link (e.g. hotel detail). */
  to?: string
}

/* ---------- Booking ---------- */

export interface GuestCount {
  adults: number
  children: number
}

export interface StaySelection {
  hotelId: string
  roomId: string
  checkIn: string // YYYY-MM-DD
  checkOut: string // YYYY-MM-DD
  guests: GuestCount
  rooms: number
}

export interface PriceBreakdown {
  nights: number
  nightlyRate: number
  rooms: number
  subtotal: number
  discount: number
  discountLabel: string | null
  taxes: number
  serviceFee: number
  total: number
}

export interface GuestDetails {
  firstName: string
  lastName: string
  email: string
  phone: string
  country: string
  specialRequests?: string
  arrivalTime?: string
}

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled'

export interface Booking {
  id: string
  reference: string
  hotelId: string
  hotelName: string
  hotelSlug: string
  hotelImage: string
  destinationName: string
  roomName: string
  checkIn: string
  checkOut: string
  guests: GuestCount
  rooms: number
  price: PriceBreakdown
  guest: GuestDetails
  status: BookingStatus
  createdAt: string
  paymentLast4: string
}

/* ---------- User ---------- */

export interface UserProfile {
  firstName: string
  lastName: string
  email: string
  phone: string
  country: string
  memberSince: string
  tier: 'Explorer' | 'Voyager' | 'Globetrotter'
}

export interface UserPreferences {
  emailDeals: boolean
  tripReminders: boolean
  priceAlerts: boolean
  currency: 'USD'
}

export type ThemeMode = 'light' | 'dark' | 'auto'

export interface Toast {
  id: number
  type: 'success' | 'error' | 'info'
  title: string
  message?: string
}
