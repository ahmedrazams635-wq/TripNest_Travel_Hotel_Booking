<script setup lang="ts">
import { ArrowRight, BedDouble, CalendarDays, Globe, Heart, Luggage, Wallet } from 'lucide-vue-next'
import { DESTINATIONS } from '~/data/destinations'
import { HOTELS } from '~/data/hotels'
import { useBookingsStore } from '~/stores/bookings'
import { useUserStore } from '~/stores/user'
import { useWishlistStore } from '~/stores/wishlist'
import { spendingByMonth } from '~/utils/bookings'
import { nightsBetween, todayISO } from '~/utils/dates'
import { formatCurrency, formatDate, formatDateRange } from '~/utils/format'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'My dashboard', robots: 'noindex' })

const user = useUserStore()
const bookings = useBookingsStore()
const wishlist = useWishlistStore()

const nextTrip = computed(() => bookings.upcoming[0])
const daysToGo = computed(() => (nextTrip.value ? nightsBetween(todayISO(), nextTrip.value.checkIn) : 0))
const spending = computed(() => spendingByMonth(bookings.bookings, 6))
const savedHotels = computed(() => HOTELS.filter((h) => wishlist.hotelIds.includes(h.id)).slice(0, 3))
const savedDestinations = computed(() => DESTINATIONS.filter((d) => wishlist.destinationIds.includes(d.id)).slice(0, 3))

const stats = computed(() => [
  { label: 'Trips booked', value: String(bookings.stats.trips), icon: Luggage },
  { label: 'Nights away', value: String(bookings.stats.nights), icon: BedDouble },
  { label: 'Destinations', value: String(bookings.stats.destinations), icon: Globe },
  { label: 'Total spent', value: formatCurrency(bookings.stats.spent), icon: Wallet },
])

const greeting = computed(() => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
})
</script>

<template>
  <div class="space-y-8">
    <header>
      <h1 class="text-3xl font-semibold sm:text-4xl">{{ greeting }}, {{ user.profile.firstName }}</h1>
      <p class="mt-1 text-ink-500">{{ user.profile.tier }} member since {{ formatDate(user.profile.memberSince) }}</p>
    </header>

    <ul class="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <li v-for="s in stats" :key="s.label" class="card p-5">
        <component :is="s.icon" class="size-5 text-brand-600" aria-hidden="true" />
        <p class="mt-3 text-2xl font-bold text-ink-900 tabular-nums dark:text-white">{{ s.value }}</p>
        <p class="text-sm text-ink-500">{{ s.label }}</p>
      </li>
    </ul>

    <div class="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
      <section class="card overflow-hidden" aria-labelledby="next-trip-title">
        <h2 id="next-trip-title" class="px-6 pt-5 font-sans text-lg font-semibold">Next trip</h2>
        <div v-if="nextTrip" class="p-6 pt-4">
          <div class="relative overflow-hidden rounded-2xl">
            <UiImage :src="nextTrip.hotelImage" :alt="nextTrip.hotelName" class="aspect-[16/8]" />
            <span class="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink-900">
              {{ daysToGo === 0 ? 'Today!' : `In ${daysToGo} day${daysToGo === 1 ? '' : 's'}` }}
            </span>
          </div>
          <h3 class="mt-4 font-sans text-xl font-semibold">{{ nextTrip.hotelName }}</h3>
          <p class="mt-1 flex items-center gap-1.5 text-sm text-ink-500"><CalendarDays class="size-4" aria-hidden="true" />{{ formatDateRange(nextTrip.checkIn, nextTrip.checkOut) }} · {{ nextTrip.destinationName }}</p>
          <div class="mt-4 flex gap-2">
            <NuxtLink :to="`/booking/confirmation/${nextTrip.id}`" class="btn-primary">View booking</NuxtLink>
            <NuxtLink :to="`/hotels/${nextTrip.hotelSlug}`" class="btn-secondary">Hotel info</NuxtLink>
          </div>
        </div>
        <div v-else class="p-6 pt-2">
          <p class="text-sm text-ink-500">No upcoming trips yet. Where will you go next?</p>
          <NuxtLink to="/destinations" class="btn-primary mt-4">Explore destinations</NuxtLink>
        </div>
      </section>

      <section class="card p-6" aria-labelledby="spend-title">
        <div class="flex items-baseline justify-between">
          <h2 id="spend-title" class="font-sans text-lg font-semibold">Travel spend</h2>
          <span class="text-xs text-ink-500">Last 6 months, by check-in</span>
        </div>
        <ClientOnly>
          <SpendingChart class="mt-4" :data="spending" />
          <template #fallback><div class="skeleton mt-4 h-60" /></template>
        </ClientOnly>
      </section>
    </div>

    <section aria-labelledby="saved-preview-title">
      <div class="mb-4 flex items-center justify-between">
        <h2 id="saved-preview-title" class="font-sans text-lg font-semibold">Recently saved</h2>
        <NuxtLink to="/dashboard/saved" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300">View all <ArrowRight class="size-4" aria-hidden="true" /></NuxtLink>
      </div>
      <div v-if="savedHotels.length || savedDestinations.length" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <NuxtLink v-for="h in savedHotels" :key="h.id" :to="`/hotels/${h.slug}`" class="card group flex items-center gap-3 p-3 hover:shadow-lift">
          <UiImage :src="h.images[0] ?? ''" :alt="h.name" class="size-16 shrink-0 rounded-xl" />
          <div class="min-w-0"><p class="truncate font-semibold text-ink-900 group-hover:text-brand-700 dark:text-white">{{ h.name }}</p><p class="text-xs text-ink-500">Hotel · {{ h.destinationName }}</p></div>
        </NuxtLink>
        <NuxtLink v-for="d in savedDestinations" :key="d.id" :to="`/destinations/${d.slug}`" class="card group flex items-center gap-3 p-3 hover:shadow-lift">
          <UiImage :src="d.heroImage" :alt="d.name" class="size-16 shrink-0 rounded-xl" />
          <div class="min-w-0"><p class="truncate font-semibold text-ink-900 group-hover:text-brand-700 dark:text-white">{{ d.name }}</p><p class="text-xs text-ink-500">Destination · {{ d.country }}</p></div>
        </NuxtLink>
      </div>
      <UiEmptyState v-else :icon="Heart" title="Nothing saved yet" description="Tap the heart on any hotel or destination to keep it here.">
        <NuxtLink to="/hotels" class="btn-primary">Browse hotels</NuxtLink>
      </UiEmptyState>
    </section>
  </div>
</template>
