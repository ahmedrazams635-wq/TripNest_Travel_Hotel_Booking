<script setup lang="ts">
import { PackageOpen } from 'lucide-vue-next'
import type { TravelPackage } from '~/types'
import { contentService } from '~/services/catalogService'

useSeoMeta({ title: 'Travel packages', description: 'Curated TripNest packages – stays, experiences and transfers in one itinerary.' })

const { data: packages, status, error, refresh } = await useAsyncData('packages', () => contentService.packages(), { lazy: true })

const LENGTHS = [
  { id: 'all', label: 'Any length', test: () => true },
  { id: 'short', label: 'Up to 5 nights', test: (p: TravelPackage) => p.nights <= 5 },
  { id: 'long', label: '6+ nights', test: (p: TravelPackage) => p.nights >= 6 },
] as const
const length = ref<(typeof LENGTHS)[number]['id']>('all')
const sort = ref<'popular' | 'price-asc' | 'price-desc'>('popular')

const visible = computed(() => {
  const test = LENGTHS.find((l) => l.id === length.value)!.test
  const list = (packages.value ?? []).filter((p) => test(p))
  if (sort.value === 'price-asc') return [...list].sort((a, b) => a.pricePerPerson - b.pricePerPerson)
  if (sort.value === 'price-desc') return [...list].sort((a, b) => b.pricePerPerson - a.pricePerPerson)
  return [...list].sort((a, b) => b.rating - a.rating)
})

const active = ref<TravelPackage | null>(null)
const open = ref(false)
</script>

<template>
  <div>
    <section class="border-b border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900/40">
      <div class="container-page py-12">
        <p class="eyebrow">Packages</p>
        <h1 class="mt-2 text-4xl font-semibold sm:text-5xl">Trips, ready to go</h1>
        <p class="mt-3 max-w-2xl text-ink-500 dark:text-ink-400">Hand-built itineraries with stays, experiences and transfers. Pick a package, then choose the hotel that suits you.</p>
        <div class="mt-6 flex flex-wrap items-center gap-2">
          <button v-for="l in LENGTHS" :key="l.id" type="button" class="chip" :class="{ 'chip-active': length === l.id }" :aria-pressed="length === l.id" @click="length = l.id">{{ l.label }}</button>
          <label class="ml-auto flex items-center gap-2 text-sm text-ink-500">
            Sort
            <select v-model="sort" class="input w-auto py-2">
              <option value="popular">Top rated</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>
      </div>
    </section>

    <section class="container-page py-10">
      <UiErrorState v-if="error" :retrying="status === 'pending'" @retry="refresh()" />
      <div v-else-if="status === 'pending' || status === 'idle'" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="i" class="skeleton h-96 rounded-2xl" />
      </div>
      <UiEmptyState v-else-if="!visible.length" :icon="PackageOpen" title="No packages match" description="Try a different trip length.">
        <button type="button" class="btn-primary" @click="length = 'all'">Show all packages</button>
      </UiEmptyState>
      <div v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <PackageCard v-for="p in visible" :key="p.id" :pkg="p" @open="(active = p), (open = true)" />
      </div>
    </section>

    <PackageDetailsModal v-model="open" :pkg="active" />
  </div>
</template>
