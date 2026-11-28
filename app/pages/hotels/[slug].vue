<script setup lang="ts">
import { ChevronRight, Clock, MapPin, Navigation, Share2 } from 'lucide-vue-next'
import { amenityLabel } from '~/data/amenities'
import { hotelService } from '~/services/catalogService'
import { useSearchStore } from '~/stores/search'
import { useToastStore } from '~/stores/toast'
import { isNotFoundError } from '~/utils/errors'
import { roomsLeft } from '~/utils/pricing'

definePageMeta({ key: (route) => route.path })

const route = useRoute()
const slug = route.params.slug as string
const toast = useToastStore()

const { data, status, error, refresh } = await useAsyncData(`hotel-${slug}`, async () => {
  const hotel = await hotelService.getBySlug(slug)
  const related = await hotelService.related(hotel)
  return { hotel, related }
})

if (error.value && isNotFoundError(error.value)) {
  throw createError({ statusCode: 404, statusMessage: 'Hotel not found', fatal: true })
}

const hotel = computed(() => data.value?.hotel)
const search = useSearchStore()
const selectedRoomId = ref(hotel.value?.rooms[0]?.id ?? '')

useSeoMeta({
  title: () => hotel.value?.name ?? 'Hotel',
  description: () => hotel.value?.shortDescription,
  ogImage: () => hotel.value?.images[0],
})

const showAllAmenities = ref(false)
const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'location', label: 'Location' },
]

function selectRoom(id: string) {
  selectedRoomId.value = id
  toast.info('Room selected', hotel.value?.rooms.find((r) => r.id === id)?.name)
}

const { copy, isSupported } = useClipboard()
async function share() {
  const url = window.location.href
  if (navigator.share) {
    try {
      await navigator.share({ title: hotel.value?.name, url })
      return
    } catch {
      /* cancelled – fall back to copying */
    }
  }
  if (isSupported.value) await copy(url)
  toast.success('Link copied', 'Share this stay with your travel companions.')
}
</script>

<template>
  <div>
    <div v-if="error" class="container-page py-16">
      <UiErrorState :retrying="status === 'pending'" @retry="refresh()" />
    </div>

    <div v-else-if="hotel && data" class="container-page py-8">
      <nav aria-label="Breadcrumb" class="mb-5 text-sm text-ink-500">
        <ol class="flex flex-wrap items-center gap-1.5">
          <li><NuxtLink to="/hotels" class="hover:text-brand-700">Hotels</NuxtLink></li>
          <li aria-hidden="true"><ChevronRight class="size-3.5" /></li>
          <li><NuxtLink :to="{ path: '/hotels', query: { destination: hotel.destinationName } }" class="hover:text-brand-700">{{ hotel.destinationName }}</NuxtLink></li>
          <li aria-hidden="true"><ChevronRight class="size-3.5" /></li>
          <li aria-current="page" class="text-ink-800 dark:text-ink-200">{{ hotel.name }}</li>
        </ol>
      </nav>

      <header class="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <span class="rounded-md bg-ink-100 px-2 py-0.5 font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300">{{ hotel.type }}</span>
            <UiStars :count="hotel.stars" />
            <span v-if="hotel.discountPercent" class="rounded-full bg-accent-500 px-2.5 py-0.5 text-xs font-bold text-white">−{{ hotel.discountPercent }}% deal</span>
          </div>
          <h1 class="mt-2 text-3xl font-semibold sm:text-4xl">{{ hotel.name }}</h1>
          <p class="mt-2 flex items-center gap-1.5 text-ink-500 dark:text-ink-400"><MapPin class="size-4" aria-hidden="true" />{{ hotel.address }}</p>
        </div>
        <div class="flex items-center gap-2">
          <UiRating :score="hotel.rating" :reviews="hotel.reviewCount" />
          <button type="button" class="btn-secondary ml-3" @click="share"><Share2 class="size-4" aria-hidden="true" />Share</button>
          <WishlistButton :id="hotel.id" :name="hotel.name" variant="outline" />
        </div>
      </header>

      <HotelGallery :images="hotel.images" :name="hotel.name" />

      <nav class="sticky top-16 z-20 -mx-4 mt-8 border-b border-ink-200 bg-ink-50/90 px-4 backdrop-blur lg:top-18 dark:border-ink-800 dark:bg-ink-950/90" aria-label="Hotel sections">
        <ul class="flex gap-6 overflow-x-auto">
          <li v-for="t in tabs" :key="t.id">
            <a :href="`#${t.id}`" class="block border-b-2 border-transparent py-3.5 text-sm font-semibold text-ink-600 hover:border-brand-600 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">{{ t.label }}</a>
          </li>
        </ul>
      </nav>

      <div class="grid gap-10 pt-8 lg:grid-cols-[1fr_380px]">
        <div class="min-w-0 space-y-14">
          <section id="overview" class="scroll-mt-36" aria-labelledby="about-title">
            <h2 id="about-title" class="text-2xl font-semibold">About this stay</h2>
            <p class="mt-4 leading-relaxed text-ink-600 dark:text-ink-300">{{ hotel.description }}</p>
            <div class="mt-6 flex flex-wrap gap-6 text-sm">
              <p class="flex items-center gap-2"><Clock class="size-4 text-brand-600" aria-hidden="true" />Check-in from <strong>{{ hotel.checkInTime }}</strong></p>
              <p class="flex items-center gap-2"><Clock class="size-4 text-brand-600" aria-hidden="true" />Check-out until <strong>{{ hotel.checkOutTime }}</strong></p>
            </div>

            <h3 class="mt-10 font-sans text-lg font-semibold">Facilities & amenities</h3>
            <ul class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <li v-for="a in showAllAmenities ? hotel.amenities : hotel.amenities.slice(0, 6)" :key="a" class="flex items-center gap-3 rounded-xl border border-ink-200 bg-white px-3.5 py-3 text-sm dark:border-ink-800 dark:bg-ink-900">
                <AmenityIcon :amenity="a" class="size-5 text-brand-600" />{{ amenityLabel(a) }}
              </li>
            </ul>
            <button v-if="hotel.amenities.length > 6" type="button" class="mt-4 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300" :aria-expanded="showAllAmenities" @click="showAllAmenities = !showAllAmenities">
              {{ showAllAmenities ? 'Show fewer' : `Show all ${hotel.amenities.length} amenities` }}
            </button>
          </section>

          <section id="rooms" class="scroll-mt-36" aria-labelledby="rooms-title">
            <div class="flex flex-wrap items-end justify-between gap-2">
              <h2 id="rooms-title" class="text-2xl font-semibold">Choose your room</h2>
              <p class="text-sm text-ink-500">Availability for {{ search.nights }} night{{ search.nights === 1 ? '' : 's' }} · update dates in the booking panel</p>
            </div>
            <div class="mt-6 space-y-4">
              <RoomCard
                v-for="room in hotel.rooms"
                :key="room.id"
                :room="room"
                :selected="room.id === selectedRoomId"
                :left="search.nights > 0 ? roomsLeft(room, search.checkIn, search.checkOut) : room.units"
                :discount-percent="hotel.discountPercent"
                @select="selectRoom(room.id)"
              />
            </div>
          </section>

          <section id="reviews" class="scroll-mt-36" aria-labelledby="reviews-title">
            <h2 id="reviews-title" class="mb-6 text-2xl font-semibold">Guest reviews</h2>
            <ReviewsSection :reviews="hotel.reviews" :rating="hotel.rating" :review-count="hotel.reviewCount" />
          </section>

          <section id="location" class="scroll-mt-36" aria-labelledby="location-title">
            <h2 id="location-title" class="text-2xl font-semibold">Location</h2>
            <p class="mt-2 text-ink-500">{{ hotel.address }}</p>
            <div class="mt-5 grid gap-6 md:grid-cols-[1fr_240px]">
              <LocationMap :lat="hotel.coordinates.lat" :lng="hotel.coordinates.lng" :label="hotel.name" />
              <div>
                <h3 class="font-sans text-sm font-semibold tracking-wide text-ink-500 uppercase">What’s nearby</h3>
                <ul class="mt-3 space-y-3">
                  <li v-for="n in hotel.nearby" :key="n.name" class="flex items-center justify-between gap-3 text-sm">
                    <span class="flex items-center gap-2"><Navigation class="size-4 text-brand-600" aria-hidden="true" />{{ n.name }}</span>
                    <span class="text-ink-500">{{ n.distance }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <aside class="lg:sticky lg:top-36 lg:self-start" aria-label="Book this stay">
          <BookingWidget v-model:roomId="selectedRoomId" :hotel="hotel" />
        </aside>
      </div>

      <section v-if="data.related.length" class="pt-20" aria-label="Related hotels">
        <UiSectionHeading eyebrow="You may also like" title="Similar stays" />
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <HotelCard v-for="h in data.related" :key="h.id" :hotel="h" />
        </div>
      </section>
    </div>
  </div>
</template>
