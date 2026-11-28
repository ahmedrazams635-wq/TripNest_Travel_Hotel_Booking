<script setup lang="ts">
import type { Review } from '~/types'
import { formatDate } from '~/utils/format'

const props = defineProps<{ reviews: Review[]; rating: number; reviewCount: number }>()

type Sort = 'recent' | 'highest' | 'lowest'
const sort = ref<Sort>('recent')
const tripType = ref<Review['tripType'] | 'All'>('All')
const visible = ref(4)

const tripTypes = computed(() => ['All', ...new Set(props.reviews.map((r) => r.tripType))] as (Review['tripType'] | 'All')[])

const sorted = computed(() => {
  const list = props.reviews.filter((r) => tripType.value === 'All' || r.tripType === tripType.value)
  return [...list].sort((a, b) =>
    sort.value === 'recent' ? b.date.localeCompare(a.date) : sort.value === 'highest' ? b.rating - a.rating : a.rating - b.rating,
  )
})

// Sub-scores are derived from the overall score so the breakdown stays consistent with it.
const categories = computed(() =>
  [
    ['Cleanliness', 0.2],
    ['Location', 0.3],
    ['Staff', 0.1],
    ['Comfort', -0.1],
    ['Value for money', -0.3],
  ].map(([label, delta]) => ({ label: label as string, score: Math.min(10, Math.max(5, +(props.rating + (delta as number)).toFixed(1))) })),
)

watch([sort, tripType], () => (visible.value = 4))
</script>

<template>
  <div class="grid gap-8 lg:grid-cols-[280px_1fr]">
    <div class="card h-fit p-6">
      <UiRating :score="rating" :reviews="reviewCount" />
      <dl class="mt-6 space-y-3">
        <div v-for="c in categories" :key="c.label">
          <div class="mb-1 flex justify-between text-sm">
            <dt class="text-ink-600 dark:text-ink-300">{{ c.label }}</dt>
            <dd class="font-semibold">{{ c.score.toFixed(1) }}</dd>
          </div>
          <div class="h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800" aria-hidden="true">
            <div class="h-full rounded-full bg-brand-600" :style="{ width: `${c.score * 10}%` }" />
          </div>
        </div>
      </dl>
    </div>

    <div>
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2" role="group" aria-label="Filter reviews by trip type">
          <button v-for="t in tripTypes" :key="t" type="button" class="chip py-1 text-xs" :class="{ 'chip-active': tripType === t }" :aria-pressed="tripType === t" @click="tripType = t">
            {{ t }}
          </button>
        </div>
        <label class="flex items-center gap-2 text-sm text-ink-500">
          Sort
          <select v-model="sort" class="input w-auto py-1.5">
            <option value="recent">Most recent</option>
            <option value="highest">Highest score</option>
            <option value="lowest">Lowest score</option>
          </select>
        </label>
      </div>

      <ul class="space-y-4">
        <li v-for="r in sorted.slice(0, visible)" :key="r.id" class="card p-5">
          <div class="flex items-start justify-between gap-4">
            <div class="flex items-center gap-3">
              <span class="flex size-10 items-center justify-center rounded-full bg-ink-100 text-sm font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-200">{{ r.author.slice(0, 1) }}</span>
              <div>
                <p class="text-sm font-semibold text-ink-900 dark:text-white">{{ r.author }}</p>
                <p class="text-xs text-ink-500">{{ r.country }} · {{ r.tripType }} · {{ formatDate(r.date) }}</p>
              </div>
            </div>
            <span class="rounded-lg bg-brand-50 px-2 py-1 text-sm font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-200">{{ r.rating.toFixed(1) }}</span>
          </div>
          <p class="mt-3 font-semibold text-ink-900 dark:text-white">“{{ r.title }}”</p>
          <p class="mt-1 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{{ r.comment }}</p>
        </li>
      </ul>
      <p v-if="!sorted.length" class="text-sm text-ink-500">No reviews from {{ tripType.toLowerCase() }} travellers yet.</p>
      <button v-if="visible < sorted.length" type="button" class="btn-secondary mt-5" @click="visible += 4">Show more reviews ({{ sorted.length - visible }})</button>
    </div>
  </div>
</template>
