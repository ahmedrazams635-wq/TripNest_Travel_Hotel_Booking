<script setup lang="ts">
import { ArrowRight, Banknote, CalendarDays, ChevronRight, Clock, Languages, Plane, Sparkles, Thermometer } from 'lucide-vue-next'
import type { TravelPackage } from '~/types'
import { contentService, destinationService, hotelService } from '~/services/catalogService'
import { useSearchStore } from '~/stores/search'
import { isNotFoundError } from '~/utils/errors'

definePageMeta({ key: (route) => route.fullPath, heroHeader: true })

const route = useRoute()
const slug = route.params.slug as string
const search = useSearchStore()

const { data, status, error, refresh } = await useAsyncData(`destination-${slug}`, async () => {
  const destination = await destinationService.getBySlug(slug)
  const [hotels, packages] = await Promise.all([hotelService.byDestination(destination.id), contentService.packages()])
  return { destination, hotels, packages: packages.filter((p) => p.destinationId === destination.id) }
})

if (error.value && isNotFoundError(error.value)) {
  throw createError({ statusCode: 404, statusMessage: 'Destination not found', fatal: true })
}

const destination = computed(() => data.value?.destination)
useSeoMeta({
  title: () => (destination.value ? `${destination.value.name}, ${destination.value.country}` : 'Destination'),
  description: () => destination.value?.tagline,
  ogImage: () => destination.value?.heroImage,
})

const info = computed(() => {
  const t = destination.value?.travelInfo
  if (!t) return []
  return [
    { icon: CalendarDays, label: 'Best time to visit', value: t.bestTime },
    { icon: Thermometer, label: 'Average temperature', value: `${t.avgTempC}°C` },
    { icon: Banknote, label: 'Currency', value: t.currency },
    { icon: Languages, label: 'Language', value: t.language },
    { icon: Clock, label: 'Time zone', value: t.timezone },
    { icon: Plane, label: 'Flight from London', value: `≈ ${t.flightHoursFromLondon} h` },
  ]
})

function findHotels() {
  if (!destination.value) return
  search.destination = destination.value.name
  navigateTo({ path: '/hotels', query: { destination: destination.value.name } })
}

const activePackage = ref<TravelPackage | null>(null)
const packageOpen = ref(false)
</script>

<template>
  <div>
    <div v-if="error" class="container-page py-16">
      <UiErrorState :retrying="status === 'pending'" @retry="refresh()" />
    </div>

    <template v-else-if="destination && data">
      <section class="relative isolate flex min-h-[460px] items-end overflow-hidden">
        <UiImage :src="destination.heroImage" :alt="`${destination.name}, ${destination.country}`" eager fill class="-z-10" />
        <div class="absolute inset-0 -z-10 bg-linear-to-t from-ink-950/85 via-ink-950/30 to-ink-950/20" aria-hidden="true" />
        <div class="container-page pt-24 pb-12 text-white">
          <nav aria-label="Breadcrumb" class="mb-4 text-sm text-white/75">
            <ol class="flex items-center gap-1.5">
              <li><NuxtLink to="/" class="hover:text-white">Home</NuxtLink></li>
              <li aria-hidden="true"><ChevronRight class="size-3.5" /></li>
              <li><NuxtLink to="/destinations" class="hover:text-white">Destinations</NuxtLink></li>
              <li aria-hidden="true"><ChevronRight class="size-3.5" /></li>
              <li aria-current="page" class="text-white">{{ destination.name }}</li>
            </ol>
          </nav>
          <p class="text-sm font-semibold tracking-[0.18em] text-brand-200 uppercase">{{ destination.country }} · {{ destination.region }}</p>
          <h1 class="mt-2 text-5xl font-semibold text-white sm:text-6xl">{{ destination.name }}</h1>
          <p class="mt-3 max-w-2xl text-lg text-white/85">{{ destination.tagline }}</p>
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" class="btn-accent" @click="findHotels">
              Find hotels in {{ destination.name }} <ArrowRight class="size-4" aria-hidden="true" />
            </button>
            <WishlistButton :id="destination.id" :name="destination.name" kind="destination" variant="outline" />
          </div>
        </div>
      </section>

      <div class="container-page grid gap-12 py-14 lg:grid-cols-[1fr_360px]">
        <div class="min-w-0 space-y-14">
          <section aria-labelledby="overview-title">
            <h2 id="overview-title" class="text-3xl font-semibold">Why visit {{ destination.name }}</h2>
            <p class="mt-4 text-lg leading-relaxed text-ink-600 dark:text-ink-300">{{ destination.description }}</p>
            <ul class="mt-5 flex flex-wrap gap-2">
              <li v-for="tag in destination.tags" :key="tag" class="chip">{{ tag }}</li>
            </ul>
          </section>

          <section aria-labelledby="highlights-title">
            <h2 id="highlights-title" class="text-3xl font-semibold">Highlights</h2>
            <div class="mt-6 grid gap-4 sm:grid-cols-2">
              <div v-for="h in destination.highlights" :key="h.title" class="card flex gap-4 p-5">
                <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  <Sparkles class="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 class="font-sans font-semibold">{{ h.title }}</h3>
                  <p class="mt-1 text-sm text-ink-600 dark:text-ink-300">{{ h.description }}</p>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="gallery-title">
            <h2 id="gallery-title" class="mb-6 text-3xl font-semibold">Gallery</h2>
            <HotelGallery :images="destination.gallery" :name="destination.name" />
          </section>

          <section aria-labelledby="stays-title">
            <UiSectionHeading :title="`Where to stay in ${destination.name}`" :subtitle="`${data.hotels.length} hand-picked stays`" :link-to="`/hotels?destination=${encodeURIComponent(destination.name)}`" link-label="Compare all" />
            <span id="stays-title" class="sr-only">Hotels in {{ destination.name }}</span>
            <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              <HotelCard v-for="h in data.hotels" :key="h.id" :hotel="h" />
            </div>
          </section>

          <section v-if="data.packages.length" aria-label="Packages">
            <UiSectionHeading title="Packages including this destination" />
            <div class="grid gap-6 sm:grid-cols-2">
              <PackageCard v-for="p in data.packages" :key="p.id" :pkg="p" @open="(activePackage = p), (packageOpen = true)" />
            </div>
          </section>
        </div>

        <aside class="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div class="card p-6">
            <h2 class="font-sans text-lg font-semibold">Travel information</h2>
            <dl class="mt-4 divide-y divide-ink-100 dark:divide-ink-800">
              <div v-for="item in info" :key="item.label" class="flex items-start gap-3 py-3">
                <component :is="item.icon" class="mt-0.5 size-4.5 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <dt class="text-xs text-ink-500">{{ item.label }}</dt>
                  <dd class="text-sm font-medium text-ink-900 dark:text-white">{{ item.value }}</dd>
                </div>
              </div>
            </dl>
          </div>
          <LocationMap :lat="destination.coordinates.lat" :lng="destination.coordinates.lng" :label="destination.name" :zoom="0.15" />
        </aside>
      </div>

      <PackageDetailsModal v-model="packageOpen" :pkg="activePackage" />
    </template>
  </div>
</template>
