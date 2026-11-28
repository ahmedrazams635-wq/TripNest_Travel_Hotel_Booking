import type { AccommodationType, Amenity, AmenityKey } from '../types'

export const AMENITIES: Amenity[] = [
  { key: 'wifi', label: 'Free Wi-Fi' },
  { key: 'pool', label: 'Swimming pool' },
  { key: 'spa', label: 'Spa & wellness' },
  { key: 'gym', label: 'Fitness centre' },
  { key: 'restaurant', label: 'Restaurant' },
  { key: 'bar', label: 'Bar & lounge' },
  { key: 'parking', label: 'Free parking' },
  { key: 'airport-shuttle', label: 'Airport shuttle' },
  { key: 'beach', label: 'Beachfront' },
  { key: 'pet-friendly', label: 'Pet friendly' },
  { key: 'air-conditioning', label: 'Air conditioning' },
  { key: 'breakfast', label: 'Breakfast included' },
  { key: 'family-rooms', label: 'Family rooms' },
  { key: 'room-service', label: '24h room service' },
  { key: 'kitchen', label: 'Kitchen' },
]

/** Amenities shown as filter options (most-searched first). */
export const FILTERABLE_AMENITIES: AmenityKey[] = [
  'wifi',
  'pool',
  'breakfast',
  'spa',
  'gym',
  'parking',
  'beach',
  'airport-shuttle',
  'pet-friendly',
  'family-rooms',
  'kitchen',
]

export const ACCOMMODATION_TYPES: AccommodationType[] = ['Hotel', 'Resort', 'Boutique', 'Villa', 'Apartment', 'Hostel']

export function amenityLabel(key: AmenityKey): string {
  return AMENITIES.find((a) => a.key === key)?.label ?? key
}
