<script setup lang="ts">
import { MapPin } from 'lucide-vue-next'
import type { Hotel } from '~/types'
import { amenityLabel } from '~/data/amenities'
import { formatCurrency } from '~/utils/format'
import { effectiveNightly } from '~/utils/pricing'

withDefaults(defineProps<{ hotel: Hotel; layout?: 'grid' | 'list' }>(), { layout: 'grid' })
</script>

<template>
  <article
    class="card group relative flex overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
    :class="layout === 'list' ? 'flex-col sm:flex-row' : 'flex-col'"
  >
    <div class="relative shrink-0" :class="layout === 'list' ? 'sm:w-72' : ''">
      <UiImage :src="hotel.images[0] ?? ''" :alt="hotel.name" class="aspect-[4/3] h-full" img-class="group-hover:scale-105" />
      <span v-if="hotel.discountPercent" class="absolute top-3 left-3 rounded-full bg-accent-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm">−{{ hotel.discountPercent }}% deal</span>
      <WishlistButton :id="hotel.id" :name="hotel.name" class="absolute top-3 right-3 z-10" />
    </div>

    <div class="flex flex-1 flex-col p-5">
      <div class="flex items-center gap-2 text-xs font-medium text-ink-500 dark:text-ink-400">
        <span class="rounded-md bg-ink-100 px-2 py-0.5 dark:bg-ink-800">{{ hotel.type }}</span>
        <UiStars :count="hotel.stars" />
      </div>
      <h3 class="mt-2 font-sans text-lg leading-snug font-semibold">
        <!-- Stretched link: the whole card is clickable while the heart stays a separate control. -->
        <NuxtLink :to="`/hotels/${hotel.slug}`" class="after:absolute after:inset-0 after:content-[''] hover:text-brand-700 dark:hover:text-brand-300">
          {{ hotel.name }}
        </NuxtLink>
      </h3>
      <p class="mt-1 flex items-center gap-1 text-sm text-ink-500 dark:text-ink-400">
        <MapPin class="size-3.5" aria-hidden="true" />{{ hotel.address.split(',').slice(0, 2).join(',') }}
      </p>
      <p class="mt-3 line-clamp-2 text-sm text-ink-600 dark:text-ink-300">{{ hotel.shortDescription }}</p>
      <ul class="mt-3 flex flex-wrap gap-1.5" aria-label="Top amenities">
        <li v-for="a in hotel.amenities.slice(0, 3)" :key="a" class="rounded-full border border-ink-200 px-2 py-0.5 text-xs text-ink-600 dark:border-ink-700 dark:text-ink-300">
          {{ amenityLabel(a) }}
        </li>
      </ul>
      <div class="mt-auto flex items-end justify-between gap-3 pt-5">
        <UiRating :score="hotel.rating" :reviews="hotel.reviewCount" size="sm" />
        <div class="text-right">
          <p v-if="hotel.discountPercent" class="text-xs text-ink-400 line-through">{{ formatCurrency(hotel.pricePerNight) }}</p>
          <p class="text-xl font-bold text-ink-900 dark:text-white">{{ formatCurrency(effectiveNightly(hotel)) }}</p>
          <p class="text-xs text-ink-500 dark:text-ink-400">per night</p>
        </div>
      </div>
    </div>
  </article>
</template>
