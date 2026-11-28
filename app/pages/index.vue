<script setup lang="ts">
import { Award, BadgeCheck, Headphones, Quote, Star } from 'lucide-vue-next'
import type { TravelPackage } from '~/types'
import { HERO_IMAGE } from '~/data/images'
import { contentService, destinationService, hotelService } from '~/services/catalogService'

definePageMeta({ heroHeader: true })
useSeoMeta({
  title: 'Hotels & travel, beautifully planned',
  description: 'Discover destinations, compare hand-picked hotels and book your next trip with TripNest.',
})

const { data: home, status, error, refresh } = await useAsyncData('home', async () => {
  const [destinations, hotels, packages, offers, testimonials] = await Promise.all([
    destinationService.popular(6),
    hotelService.featured(6),
    contentService.packages(),
    contentService.offers(),
    contentService.testimonials(),
  ])
  return { destinations, hotels, packages: packages.slice(0, 3), offers, testimonials }
})

const pending = computed(() => status.value === 'pending')
const activePackage = ref<TravelPackage | null>(null)
const packageOpen = ref(false)
function openPackage(pkg: TravelPackage) {
  activePackage.value = pkg
  packageOpen.value = true
}

const trust = [
  { icon: BadgeCheck, title: 'No hidden fees', text: 'Taxes and fees shown before you book.' },
  { icon: Award, title: '3,600+ verified reviews', text: 'Real guests, real stays.' },
  { icon: Headphones, title: '24/7 support', text: 'Humans on hand wherever you are.' },
]
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative isolate flex min-h-[640px] items-center overflow-hidden pt-24 pb-16 lg:min-h-[720px]">
      <UiImage :src="HERO_IMAGE" alt="" eager fill class="-z-10" />
      <div class="absolute inset-0 -z-10 bg-linear-to-b from-ink-950/70 via-ink-950/35 to-ink-950/75" aria-hidden="true" />
      <div class="container-page">
        <div class="max-w-3xl animate-fade-up">
          <p class="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur">
            <Star class="size-3.5 fill-amber-300 text-amber-300" aria-hidden="true" />Rated 4.8/5 by 12,000+ travellers
          </p>
          <h1 class="text-4xl leading-[1.05] font-semibold text-white sm:text-6xl lg:text-7xl">Stay somewhere <em class="font-medium text-brand-200">unforgettable</em></h1>
          <p class="mt-5 max-w-xl text-lg text-white/85">Hand-picked hotels, villas and hideaways in 12 of the world’s most inspiring destinations – with every fee shown up front.</p>
        </div>
        <div class="mt-10 animate-fade-up [animation-delay:120ms]">
          <SearchBar />
        </div>
        <ul class="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/85">
          <li v-for="t in trust" :key="t.title" class="flex items-center gap-2">
            <component :is="t.icon" class="size-4.5 text-brand-200" aria-hidden="true" />
            <span><strong class="text-white">{{ t.title }}</strong> · {{ t.text }}</span>
          </li>
        </ul>
      </div>
    </section>

    <div v-if="error" class="container-page py-16">
      <UiErrorState :retrying="pending" @retry="refresh()" />
    </div>

    <template v-else>
      <!-- Popular destinations -->
      <section class="container-page pt-20" aria-label="Popular destinations">
        <UiSectionHeading eyebrow="Popular right now" title="Destinations travellers love" subtitle="From caldera sunsets to temple-lined lanes – the places our community is booking this season." link-to="/destinations" link-label="All destinations" />
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <template v-if="pending">
            <div v-for="i in 6" :key="i" class="skeleton aspect-[4/5] rounded-3xl" />
          </template>
          <DestinationCard v-for="d in home?.destinations" v-else :key="d.id" :destination="d" />
        </div>
      </section>

      <!-- Featured hotels -->
      <section class="container-page pt-24" aria-label="Featured hotels">
        <UiSectionHeading eyebrow="Featured stays" title="Hotels with a story" subtitle="Our editors’ favourite places to stay – each one rated 9+ by guests." link-to="/hotels?sort=rating-desc" link-label="Browse all hotels" />
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <template v-if="pending"><HotelCardSkeleton v-for="i in 3" :key="i" /></template>
          <HotelCard v-for="h in home?.hotels" v-else :key="h.id" :hotel="h" />
        </div>
      </section>

      <!-- Trending packages -->
      <section class="mt-24 bg-white py-20 dark:bg-ink-900/40" aria-label="Trending travel packages">
        <div class="container-page">
          <UiSectionHeading eyebrow="Trending packages" title="Trips planned for you" subtitle="Stays, experiences and transfers bundled into one easy itinerary." link-to="/packages" link-label="All packages" />
          <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
            <template v-if="pending"><div v-for="i in 3" :key="i" class="skeleton h-96 rounded-2xl" /></template>
            <PackageCard v-for="p in home?.packages" v-else :key="p.id" :pkg="p" @open="openPackage(p)" />
          </div>
        </div>
      </section>

      <!-- Special offers -->
      <section class="container-page pt-24" aria-label="Special offers">
        <UiSectionHeading eyebrow="Special offers" title="Deals worth packing for" />
        <div class="grid gap-6 lg:grid-cols-3">
          <OfferCard v-for="o in home?.offers" :key="o.id" :offer="o" />
        </div>
      </section>

      <!-- Testimonials -->
      <section class="container-page pt-24" aria-label="Testimonials">
        <UiSectionHeading eyebrow="Traveller stories" title="Loved by people who travel a lot" />
        <div class="grid gap-6 md:grid-cols-3">
          <figure v-for="t in home?.testimonials" :key="t.id" class="card flex flex-col p-6">
            <Quote class="size-8 text-brand-200 dark:text-brand-800" aria-hidden="true" />
            <blockquote class="mt-3 flex-1 text-ink-700 dark:text-ink-200">“{{ t.quote }}”</blockquote>
            <UiStars :count="t.rating" :max="5" class="mt-5" />
            <figcaption class="mt-4 flex items-center gap-3 border-t border-ink-100 pt-4 dark:border-ink-800">
              <span class="flex size-10 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-100">{{ t.avatarInitials }}</span>
              <span>
                <span class="block text-sm font-semibold text-ink-900 dark:text-white">{{ t.name }}</span>
                <span class="block text-xs text-ink-500">{{ t.location }} · {{ t.trip }}</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>
    </template>

    <div class="pt-24">
      <NewsletterSignup />
    </div>

    <PackageDetailsModal v-model="packageOpen" :pkg="activePackage" />
  </div>
</template>
