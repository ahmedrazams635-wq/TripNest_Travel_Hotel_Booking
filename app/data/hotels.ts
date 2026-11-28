import type { AccommodationType, AmenityKey, Hotel, Review, Room } from '../types'
import { slugify } from '../utils/format'
import { pickMany, randomInt, seededRandom } from '../utils/random'
import { DESTINATIONS } from './destinations'
import { HOTEL_EXTERIORS, HOTEL_ROOMS, unsplash } from './images'

/**
 * Compact hotel definitions. Rooms, reviews, galleries and coordinates are expanded
 * deterministically by `buildHotel` so the catalogue stays realistic but maintainable.
 */
interface HotelSeed {
  name: string
  destinationId: string
  type: AccommodationType
  stars: 3 | 4 | 5
  rating: number
  price: number
  area: string
  short: string
  amenities: AmenityKey[]
  discount?: number
  featured?: boolean
}

const SEEDS: HotelSeed[] = [
  // Santorini
  { name: 'Caldera Whisper Suites', destinationId: 'd-santorini', type: 'Boutique', stars: 5, rating: 9.4, price: 420, area: 'Imerovigli', short: 'Cave suites carved into the cliff with private plunge pools and caldera views.', amenities: ['wifi', 'pool', 'breakfast', 'spa', 'air-conditioning', 'room-service', 'airport-shuttle'], featured: true },
  { name: 'Oia Blue Horizon Hotel', destinationId: 'd-santorini', type: 'Hotel', stars: 4, rating: 8.9, price: 265, area: 'Oia', short: 'Steps from the famous sunset point with an infinity pool facing the sea.', amenities: ['wifi', 'pool', 'breakfast', 'bar', 'air-conditioning'], discount: 15 },
  { name: 'Kamari Sands Resort', destinationId: 'd-santorini', type: 'Resort', stars: 4, rating: 8.5, price: 185, area: 'Kamari Beach', short: 'Family-friendly resort on the black-sand beach with two pools.', amenities: ['wifi', 'pool', 'beach', 'restaurant', 'family-rooms', 'parking', 'gym'] },
  // Kyoto
  { name: 'Hanami Ryokan Gion', destinationId: 'd-kyoto', type: 'Boutique', stars: 5, rating: 9.5, price: 380, area: 'Gion', short: 'Traditional ryokan with tatami suites, kaiseki dinners and an onsen bath.', amenities: ['wifi', 'spa', 'breakfast', 'restaurant', 'air-conditioning', 'room-service'], featured: true },
  { name: 'Kyoto Station Grand', destinationId: 'd-kyoto', type: 'Hotel', stars: 4, rating: 8.7, price: 165, area: 'Shimogyo', short: 'Modern rooms above Kyoto Station – ideal for day trips to Nara and Osaka.', amenities: ['wifi', 'gym', 'restaurant', 'bar', 'air-conditioning', 'family-rooms'] },
  { name: 'Bamboo Lane Hostel', destinationId: 'd-kyoto', type: 'Hostel', stars: 3, rating: 8.8, price: 48, area: 'Arashiyama', short: 'Design-led capsule and private rooms near the bamboo grove.', amenities: ['wifi', 'kitchen', 'air-conditioning'], discount: 10 },
  // Bali
  { name: 'Ubud Jungle Sanctuary', destinationId: 'd-bali', type: 'Villa', stars: 5, rating: 9.6, price: 340, area: 'Ubud', short: 'Private pool villas suspended above the Ayung River valley.', amenities: ['wifi', 'pool', 'spa', 'breakfast', 'restaurant', 'airport-shuttle', 'room-service', 'air-conditioning'], featured: true, discount: 20 },
  { name: 'Seminyak Surf House', destinationId: 'd-bali', type: 'Boutique', stars: 4, rating: 8.6, price: 125, area: 'Seminyak', short: 'Laid-back boutique stay a short walk from beach clubs and sunset bars.', amenities: ['wifi', 'pool', 'bar', 'breakfast', 'air-conditioning', 'pet-friendly'] },
  { name: 'Uluwatu Cliff Resort', destinationId: 'd-bali', type: 'Resort', stars: 5, rating: 9.1, price: 275, area: 'Uluwatu', short: 'Clifftop infinity pools above the Indian Ocean and a private beach.', amenities: ['wifi', 'pool', 'beach', 'spa', 'gym', 'restaurant', 'bar', 'family-rooms', 'parking'] },
  // Paris
  { name: 'Maison Lumière Saint-Germain', destinationId: 'd-paris', type: 'Boutique', stars: 5, rating: 9.3, price: 460, area: 'Saint-Germain-des-Prés', short: 'Haussmann townhouse with Eiffel Tower views from the top-floor suites.', amenities: ['wifi', 'spa', 'bar', 'room-service', 'air-conditioning', 'breakfast'], featured: true },
  { name: 'Hôtel Montmartre Atelier', destinationId: 'd-paris', type: 'Hotel', stars: 4, rating: 8.8, price: 215, area: 'Montmartre', short: 'Artist-inspired rooms on a quiet street below the Sacré-Cœur.', amenities: ['wifi', 'breakfast', 'bar', 'air-conditioning', 'pet-friendly'], discount: 12 },
  { name: 'Le Marais Lofts', destinationId: 'd-paris', type: 'Apartment', stars: 4, rating: 8.9, price: 245, area: 'Le Marais', short: 'Stylish serviced apartments with full kitchens in the heart of the Marais.', amenities: ['wifi', 'kitchen', 'air-conditioning', 'family-rooms'] },
  // Marrakech
  { name: 'Riad Dar Zellige', destinationId: 'd-marrakech', type: 'Boutique', stars: 4, rating: 9.4, price: 145, area: 'Medina', short: 'Restored riad with a mosaic courtyard pool and rooftop dinners.', amenities: ['wifi', 'pool', 'breakfast', 'spa', 'airport-shuttle', 'air-conditioning'], featured: true },
  { name: 'Palmeraie Oasis Resort', destinationId: 'd-marrakech', type: 'Resort', stars: 5, rating: 8.9, price: 230, area: 'Palmeraie', short: 'Sprawling palm-grove resort with a vast pool, golf and hammam.', amenities: ['wifi', 'pool', 'spa', 'gym', 'restaurant', 'bar', 'parking', 'family-rooms'], discount: 18 },
  { name: 'Atlas View Hostel', destinationId: 'd-marrakech', type: 'Hostel', stars: 3, rating: 8.4, price: 32, area: 'Kasbah', short: 'Sociable rooftop hostel with mountain views and cooking classes.', amenities: ['wifi', 'breakfast', 'kitchen'] },
  // Maldives
  { name: 'Azure Atoll Overwater Villas', destinationId: 'd-maldives', type: 'Villa', stars: 5, rating: 9.7, price: 890, area: 'South Malé Atoll', short: 'Overwater villas with glass floors, private pools and a house reef.', amenities: ['wifi', 'pool', 'beach', 'spa', 'restaurant', 'bar', 'airport-shuttle', 'room-service', 'breakfast'], featured: true },
  { name: 'Coral Garden Island Resort', destinationId: 'd-maldives', type: 'Resort', stars: 5, rating: 9.2, price: 560, area: 'Baa Atoll', short: 'All-inclusive island resort in a UNESCO biosphere reserve.', amenities: ['wifi', 'pool', 'beach', 'spa', 'gym', 'restaurant', 'bar', 'family-rooms', 'airport-shuttle'], discount: 25 },
  { name: 'Maafushi Beach Inn', destinationId: 'd-maldives', type: 'Hotel', stars: 3, rating: 8.5, price: 135, area: 'Maafushi', short: 'Great-value guesthouse on a local island with excursion desk.', amenities: ['wifi', 'beach', 'breakfast', 'air-conditioning', 'restaurant'] },
  // Dubai
  { name: 'Marina Skyline Tower', destinationId: 'd-dubai', type: 'Hotel', stars: 5, rating: 9.0, price: 310, area: 'Dubai Marina', short: 'Floor-to-ceiling marina views, rooftop pool and 12 restaurants.', amenities: ['wifi', 'pool', 'spa', 'gym', 'restaurant', 'bar', 'parking', 'room-service'], featured: true },
  { name: 'Palm Crescent Beach Resort', destinationId: 'd-dubai', type: 'Resort', stars: 5, rating: 9.2, price: 450, area: 'Palm Jumeirah', short: 'Private beach, waterpark access and a kids’ club on the Palm.', amenities: ['wifi', 'pool', 'beach', 'spa', 'gym', 'restaurant', 'bar', 'family-rooms', 'airport-shuttle'], discount: 10 },
  { name: 'Al Fahidi Heritage House', destinationId: 'd-dubai', type: 'Boutique', stars: 4, rating: 8.8, price: 140, area: 'Al Fahidi', short: 'Wind-tower courtyard house in Old Dubai near the creek and souks.', amenities: ['wifi', 'breakfast', 'air-conditioning', 'parking'] },
  // New York
  { name: 'The Hudson Standard', destinationId: 'd-new-york', type: 'Hotel', stars: 4, rating: 8.7, price: 295, area: 'Chelsea', short: 'Loft-style rooms beside the High Line with a buzzing rooftop bar.', amenities: ['wifi', 'gym', 'bar', 'restaurant', 'air-conditioning', 'pet-friendly'], featured: true },
  { name: 'Central Park Grand', destinationId: 'd-new-york', type: 'Hotel', stars: 5, rating: 9.1, price: 520, area: 'Midtown', short: 'Classic luxury with park-view suites and a celebrated spa.', amenities: ['wifi', 'spa', 'gym', 'restaurant', 'bar', 'room-service', 'air-conditioning'] },
  { name: 'Brooklyn Brownstone Suites', destinationId: 'd-new-york', type: 'Apartment', stars: 4, rating: 8.9, price: 210, area: 'Williamsburg', short: 'Spacious apartments with kitchens, steps from cafés and the L train.', amenities: ['wifi', 'kitchen', 'air-conditioning', 'family-rooms', 'pet-friendly'], discount: 15 },
  // Cape Town
  { name: 'Table Mountain Lodge', destinationId: 'd-cape-town', type: 'Boutique', stars: 5, rating: 9.4, price: 240, area: 'Gardens', short: 'Elegant lodge at the foot of Table Mountain with a heated pool.', amenities: ['wifi', 'pool', 'breakfast', 'spa', 'parking', 'airport-shuttle'], featured: true },
  { name: 'Camps Bay Beach Hotel', destinationId: 'd-cape-town', type: 'Hotel', stars: 4, rating: 8.8, price: 175, area: 'Camps Bay', short: 'Across the road from the palm-lined beach and sunset strip.', amenities: ['wifi', 'pool', 'beach', 'restaurant', 'bar', 'parking'] },
  { name: 'V&A Waterfront Apartments', destinationId: 'd-cape-town', type: 'Apartment', stars: 4, rating: 8.6, price: 130, area: 'V&A Waterfront', short: 'Harbour-view apartments close to restaurants and the Robben Island ferry.', amenities: ['wifi', 'kitchen', 'parking', 'gym', 'family-rooms'], discount: 20 },
  // Lisbon
  { name: 'Alfama Fado House', destinationId: 'd-lisbon', type: 'Boutique', stars: 4, rating: 9.2, price: 175, area: 'Alfama', short: 'Tiled townhouse with river-view terrace and nightly fado.', amenities: ['wifi', 'breakfast', 'bar', 'air-conditioning'], featured: true },
  { name: 'Avenida Liberdade Palace', destinationId: 'd-lisbon', type: 'Hotel', stars: 5, rating: 9.0, price: 290, area: 'Avenida da Liberdade', short: '19th-century palace hotel with an indoor pool and spa.', amenities: ['wifi', 'pool', 'spa', 'gym', 'restaurant', 'bar', 'parking', 'room-service'], discount: 10 },
  { name: 'Bairro Alto Social Hostel', destinationId: 'd-lisbon', type: 'Hostel', stars: 3, rating: 8.7, price: 38, area: 'Bairro Alto', short: 'Lively hostel with walking tours and a shared kitchen.', amenities: ['wifi', 'kitchen', 'breakfast'] },
  // Sydney
  { name: 'Harbour Lights Hotel', destinationId: 'd-sydney', type: 'Hotel', stars: 5, rating: 9.1, price: 380, area: 'The Rocks', short: 'Opera House and Harbour Bridge views from every room.', amenities: ['wifi', 'pool', 'gym', 'restaurant', 'bar', 'room-service', 'air-conditioning'], featured: true },
  { name: 'Bondi Shores Apartments', destinationId: 'd-sydney', type: 'Apartment', stars: 4, rating: 8.8, price: 220, area: 'Bondi Beach', short: 'Bright apartments one block from the sand and the coastal walk.', amenities: ['wifi', 'kitchen', 'beach', 'air-conditioning', 'family-rooms', 'parking'], discount: 12 },
  { name: 'Surry Hills Boutique', destinationId: 'd-sydney', type: 'Boutique', stars: 4, rating: 8.6, price: 175, area: 'Surry Hills', short: 'Converted warehouse surrounded by Sydney’s best cafés.', amenities: ['wifi', 'bar', 'breakfast', 'air-conditioning', 'pet-friendly'] },
  // Amalfi
  { name: 'Villa Limoni Positano', destinationId: 'd-amalfi', type: 'Villa', stars: 5, rating: 9.6, price: 580, area: 'Positano', short: 'Terraced villa among lemon groves with a cliffside pool.', amenities: ['wifi', 'pool', 'breakfast', 'spa', 'room-service', 'air-conditioning', 'airport-shuttle'], featured: true },
  { name: 'Hotel Marina Amalfi', destinationId: 'd-amalfi', type: 'Hotel', stars: 4, rating: 8.9, price: 260, area: 'Amalfi', short: 'Harbourfront hotel beside the ferry pier and cathedral square.', amenities: ['wifi', 'breakfast', 'restaurant', 'bar', 'air-conditioning', 'beach'], discount: 15 },
  { name: 'Ravello Garden Retreat', destinationId: 'd-amalfi', type: 'Boutique', stars: 4, rating: 9.1, price: 310, area: 'Ravello', short: 'Quiet hilltop retreat with gardens, concerts and sea views.', amenities: ['wifi', 'pool', 'breakfast', 'restaurant', 'parking'] },
]

/* ---------- Generators ---------- */

const ROOM_TEMPLATES: Record<AccommodationType, { name: string; mult: number; maxGuests: number; beds: string; size: number; perks: string[] }[]> = {
  Hotel: [
    { name: 'Classic Double Room', mult: 1, maxGuests: 2, beds: '1 queen bed', size: 24, perks: ['City view', 'Rain shower'] },
    { name: 'Deluxe King Room', mult: 1.35, maxGuests: 3, beds: '1 king bed + sofa bed', size: 32, perks: ['High floor', 'Nespresso machine', 'Bathtub'] },
    { name: 'Executive Suite', mult: 2.1, maxGuests: 4, beds: '1 king bed + 2 singles', size: 55, perks: ['Separate lounge', 'Club lounge access', 'Late checkout'] },
  ],
  Resort: [
    { name: 'Garden View Room', mult: 1, maxGuests: 2, beds: '1 king bed', size: 38, perks: ['Private balcony', 'Garden view'] },
    { name: 'Ocean View Room', mult: 1.4, maxGuests: 3, beds: '1 king bed + daybed', size: 42, perks: ['Sea view', 'Bathtub', 'Minibar'] },
    { name: 'Family Suite', mult: 1.9, maxGuests: 5, beds: '1 king bed + 2 bunk beds', size: 70, perks: ['Two bedrooms', 'Kids’ club access', 'Terrace'] },
  ],
  Boutique: [
    { name: 'Cosy Double', mult: 1, maxGuests: 2, beds: '1 double bed', size: 20, perks: ['Designer interiors', 'Local toiletries'] },
    { name: 'Superior Room', mult: 1.3, maxGuests: 2, beds: '1 king bed', size: 28, perks: ['View', 'Welcome drink', 'Bathrobes'] },
    { name: 'Signature Suite', mult: 2, maxGuests: 3, beds: '1 king bed + daybed', size: 45, perks: ['Private terrace', 'Soaking tub', 'Butler service'] },
  ],
  Villa: [
    { name: 'One-Bedroom Pool Villa', mult: 1, maxGuests: 2, beds: '1 king bed', size: 120, perks: ['Private pool', 'Outdoor shower', 'Daily breakfast'] },
    { name: 'Two-Bedroom Pool Villa', mult: 1.6, maxGuests: 4, beds: '2 king beds', size: 190, perks: ['Private pool', 'Living pavilion', 'Butler'] },
    { name: 'Grand Residence', mult: 2.5, maxGuests: 6, beds: '3 king beds', size: 320, perks: ['Private chef on request', 'Spa room', 'Infinity pool'] },
  ],
  Apartment: [
    { name: 'Studio Apartment', mult: 1, maxGuests: 2, beds: '1 queen bed', size: 30, perks: ['Kitchenette', 'Washer'] },
    { name: 'One-Bedroom Apartment', mult: 1.3, maxGuests: 3, beds: '1 king bed + sofa bed', size: 48, perks: ['Full kitchen', 'Balcony', 'Washer & dryer'] },
    { name: 'Two-Bedroom Apartment', mult: 1.8, maxGuests: 5, beds: '1 king + 2 singles + sofa bed', size: 75, perks: ['Two bathrooms', 'Dining for six', 'Workspace'] },
  ],
  Hostel: [
    { name: 'Bed in 6-Bed Dorm', mult: 1, maxGuests: 1, beds: '1 single bunk', size: 22, perks: ['Personal locker', 'Reading light'] },
    { name: 'Private Double', mult: 2.2, maxGuests: 2, beds: '1 double bed', size: 14, perks: ['Private room', 'Towels included'] },
    { name: 'Private Family Room', mult: 3.2, maxGuests: 4, beds: '1 double + 1 bunk', size: 20, perks: ['Ensuite bathroom', 'Breakfast option'] },
  ],
}

const REVIEW_POOL: { title: string; comment: string; min: number }[] = [
  { title: 'Exceptional from start to finish', comment: 'The staff remembered our names from day one and the room was spotless. Breakfast was a highlight of every morning.', min: 9 },
  { title: 'Perfect location', comment: 'Everything we wanted to see was within walking distance. Quiet at night despite being so central.', min: 8 },
  { title: 'Would stay again', comment: 'Comfortable bed, great shower and a helpful concierge who booked all our tours. Excellent value for money.', min: 8 },
  { title: 'Stunning views', comment: 'We spent every evening on the terrace watching the sunset. Photos don’t do it justice.', min: 9 },
  { title: 'Great for families', comment: 'The kids loved the pool and the staff went out of their way to make them feel welcome.', min: 8 },
  { title: 'Lovely, a few small niggles', comment: 'Beautiful property and friendly team. Wi-Fi was a little patchy in our room, but nothing that spoiled the trip.', min: 7 },
  { title: 'Ideal for a short break', comment: 'Smooth check-in, stylish room and a fantastic restaurant downstairs. Exactly what we needed.', min: 8 },
  { title: 'Honeymoon magic', comment: 'They surprised us with flowers and a bottle of wine. Truly memorable – thank you!', min: 9 },
  { title: 'Good value', comment: 'Clean, comfortable and well located. Rooms are compact but cleverly designed.', min: 7 },
  { title: 'Spa was outstanding', comment: 'Booked a massage every day. The wellness area is calm, modern and beautifully maintained.', min: 9 },
]

const REVIEWERS = [
  ['Sofia M.', 'Spain'], ['James W.', 'United Kingdom'], ['Aiko T.', 'Japan'], ['Lucas B.', 'Brazil'], ['Priya S.', 'India'],
  ['Emma L.', 'Germany'], ['Omar H.', 'Pakistan'], ['Chloe D.', 'France'], ['Daniel K.', 'United States'], ['Fatima Z.', 'UAE'],
  ['Noah P.', 'Australia'], ['Isabella R.', 'Italy'], ['Ahmed R.', 'Egypt'], ['Grace N.', 'Canada'],
] as const

const TRIP_TYPES: Review['tripType'][] = ['Couple', 'Family', 'Solo', 'Business', 'Friends']

function buildRooms(seed: HotelSeed, hotelSlug: string, rand: () => number): Room[] {
  const images = pickMany(HOTEL_ROOMS, 3, rand)
  return ROOM_TEMPLATES[seed.type].map((t, i) => ({
    id: `${hotelSlug}-r${i + 1}`,
    name: t.name,
    description: `${t.size} m² · ${t.beds}. ${t.perks.join(', ')}.`,
    image: unsplash(images[i % images.length]!, 800),
    pricePerNight: Math.round(seed.price * t.mult),
    maxGuests: t.maxGuests,
    beds: t.beds,
    sizeSqm: t.size,
    units: randomInt(2, 8, rand),
    perks: t.perks,
    refundable: i !== 0 || rand() > 0.4,
  }))
}

function buildReviews(seed: HotelSeed, hotelSlug: string, rand: () => number): Review[] {
  const count = randomInt(6, 9, rand)
  const eligible = REVIEW_POOL.filter((r) => r.min <= Math.round(seed.rating))
  const picks = pickMany(eligible.length ? eligible : REVIEW_POOL, count, rand)
  const people = pickMany(REVIEWERS, count, rand)
  return picks.map((r, i) => {
    const rating = Math.min(10, Math.max(6, Math.round((seed.rating + (rand() - 0.5) * 1.6) * 10) / 10))
    const month = randomInt(1, 10, rand)
    const day = randomInt(1, 28, rand)
    const person = people[i % people.length]!
    return {
      id: `${hotelSlug}-rev${i + 1}`,
      author: person[0],
      country: person[1],
      rating,
      title: r.title,
      comment: r.comment,
      date: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      tripType: TRIP_TYPES[randomInt(0, TRIP_TYPES.length - 1, rand)]!,
    }
  })
}

function buildHotel(seed: HotelSeed): Hotel {
  const destination = DESTINATIONS.find((d) => d.id === seed.destinationId)
  if (!destination) throw new Error(`Unknown destination ${seed.destinationId} for ${seed.name}`)
  const slug = slugify(seed.name)
  const rand = seededRandom(slug)
  const rooms = buildRooms(seed, slug, rand)
  const exteriors = pickMany(HOTEL_EXTERIORS, 3, rand).map((id) => unsplash(id, 1400))
  const interiors = rooms.map((r) => r.image.replace('w=800', 'w=1400'))
  const nearby = destination.highlights.slice(0, 3).map((h) => ({
    name: h.title,
    distance: `${(rand() * 6 + 0.3).toFixed(1)} km`,
  }))

  return {
    id: `h-${slug}`,
    slug,
    name: seed.name,
    destinationId: destination.id,
    destinationName: destination.name,
    country: destination.country,
    type: seed.type,
    stars: seed.stars,
    rating: seed.rating,
    reviewCount: randomInt(140, 2600, rand),
    pricePerNight: Math.min(...rooms.map((r) => r.pricePerNight)),
    discountPercent: seed.discount,
    shortDescription: seed.short,
    description: `${seed.short} Set in ${seed.area}, ${seed.name} puts you close to the best of ${destination.name} – ${destination.highlights
      .slice(0, 2)
      .map((h) => h.title)
      .join(' and ')} are an easy trip away. Expect thoughtful service, calm and comfortable rooms, and a team happy to help plan every day of your stay.`,
    images: [...exteriors, ...interiors],
    amenities: seed.amenities,
    address: `${seed.area}, ${destination.name}, ${destination.country}`,
    coordinates: {
      lat: +(destination.coordinates.lat + (rand() - 0.5) * 0.04).toFixed(5),
      lng: +(destination.coordinates.lng + (rand() - 0.5) * 0.04).toFixed(5),
    },
    nearby,
    checkInTime: seed.type === 'Hostel' ? '14:00' : '15:00',
    checkOutTime: seed.type === 'Villa' ? '12:00' : '11:00',
    rooms,
    reviews: buildReviews(seed, slug, rand),
    featured: seed.featured,
  }
}

export const HOTELS: Hotel[] = SEEDS.map(buildHotel)
