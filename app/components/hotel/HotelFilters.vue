<script setup lang="ts">
import type { AccommodationType, AmenityKey, HotelQuery } from '~/types'
import { ACCOMMODATION_TYPES, FILTERABLE_AMENITIES, amenityLabel } from '~/data/amenities'

/** Filter panel for the hotel listing. Emits a new query object on every change (immutable updates). */
const props = defineProps<{ query: HotelQuery }>()
const emit = defineEmits<{ update: [query: HotelQuery]; reset: [] }>()

const PRICE_STEPS = [0, 50, 100, 150, 200, 300, 400, 600, 1000]
const RATINGS = [
  { value: 9, label: '9+ Superb' },
  { value: 8.5, label: '8.5+ Excellent' },
  { value: 8, label: '8+ Very good' },
]

function patch(next: Partial<HotelQuery>) {
  emit('update', { ...props.query, ...next })
}

function toggle<T extends string>(list: T[] | undefined, value: T): T[] {
  const current = list ?? []
  return current.includes(value) ? current.filter((x) => x !== value) : [...current, value]
}

const toggleType = (t: AccommodationType) => patch({ types: toggle(props.query.types, t) })
const toggleAmenity = (a: AmenityKey) => patch({ amenities: toggle(props.query.amenities, a) })

const minPriceModel = computed({
  get: () => props.query.minPrice ?? 0,
  set: (v: number) => patch({ minPrice: v > 0 ? v : undefined }),
})
const maxPriceModel = computed({
  get: () => props.query.maxPrice ?? 1000,
  set: (v: number) => patch({ maxPrice: v < 1000 ? v : undefined }),
})
</script>

<template>
  <div class="space-y-7">
    <fieldset>
      <legend class="mb-3 text-sm font-semibold text-ink-900 dark:text-white">Price per night</legend>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label for="filter-min-price" class="mb-1 block text-xs text-ink-500">Min</label>
          <select id="filter-min-price" v-model.number="minPriceModel" class="input py-2">
            <option v-for="p in PRICE_STEPS.filter((s) => s < maxPriceModel)" :key="p" :value="p">{{ p === 0 ? 'Any' : `$${p}` }}</option>
          </select>
        </div>
        <div>
          <label for="filter-max-price" class="mb-1 block text-xs text-ink-500">Max</label>
          <select id="filter-max-price" v-model.number="maxPriceModel" class="input py-2">
            <option v-for="p in PRICE_STEPS.filter((s) => s > minPriceModel)" :key="p" :value="p">{{ p === 1000 ? 'Any' : `$${p}` }}</option>
          </select>
        </div>
      </div>
    </fieldset>

    <fieldset>
      <legend class="mb-3 text-sm font-semibold text-ink-900 dark:text-white">Guest rating</legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="r in RATINGS"
          :key="r.value"
          type="button"
          class="chip"
          :class="{ 'chip-active': query.minRating === r.value }"
          :aria-pressed="query.minRating === r.value"
          @click="patch({ minRating: query.minRating === r.value ? undefined : r.value })"
        >
          {{ r.label }}
        </button>
      </div>
    </fieldset>

    <fieldset>
      <legend class="mb-3 text-sm font-semibold text-ink-900 dark:text-white">Accommodation type</legend>
      <div class="grid grid-cols-2 gap-2">
        <label v-for="t in ACCOMMODATION_TYPES" :key="t" class="flex cursor-pointer items-center gap-2.5 text-sm text-ink-700 dark:text-ink-200">
          <input
            type="checkbox"
            class="size-4 rounded border-ink-300 accent-brand-700"
            :checked="query.types?.includes(t)"
            @change="toggleType(t)"
          />
          {{ t }}
        </label>
      </div>
    </fieldset>

    <fieldset>
      <legend class="mb-3 text-sm font-semibold text-ink-900 dark:text-white">Facilities</legend>
      <div class="space-y-2.5">
        <label v-for="a in FILTERABLE_AMENITIES" :key="a" class="flex cursor-pointer items-center gap-2.5 text-sm text-ink-700 dark:text-ink-200">
          <input
            type="checkbox"
            class="size-4 rounded border-ink-300 accent-brand-700"
            :checked="query.amenities?.includes(a)"
            @change="toggleAmenity(a)"
          />
          <AmenityIcon :amenity="a" class="size-4 text-ink-400" />
          {{ amenityLabel(a) }}
        </label>
      </div>
    </fieldset>

    <label class="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-accent-50 px-4 py-3 text-sm font-medium text-accent-600 dark:bg-accent-500/10 dark:text-accent-400">
      Only show deals
      <input type="checkbox" class="size-4 accent-accent-500" :checked="query.dealsOnly" @change="patch({ dealsOnly: !query.dealsOnly })" />
    </label>

    <button type="button" class="btn-ghost w-full" @click="emit('reset')">Clear all filters</button>
  </div>
</template>
