<script setup lang="ts">
import { MapPinOff, Search, X } from 'lucide-vue-next'
import type { DestinationQuery, Region } from '~/types'
import { COUNTRIES } from '~/data/destinations'
import { destinationService } from '~/services/catalogService'
import { destinationQueryFromRoute, destinationQueryToRoute } from '~/utils/search'

useSeoMeta({ title: 'Explore destinations', description: 'Browse TripNest destinations by country, budget and popularity.' })

const route = useRoute()
const router = useRouter()
const query = ref<DestinationQuery>(destinationQueryFromRoute(route.query))
const searchText = computed({
  get: () => query.value.search ?? '',
  set: (search: string) => (query.value = { ...query.value, search }),
})
const debouncedSearch = refDebounced(searchText, 250)
const effective = computed<DestinationQuery>(() => ({ ...query.value, search: debouncedSearch.value }))

const { data: destinations, status, error, refresh } = await useAsyncData('destinations', () => destinationService.list(effective.value), {
  watch: [effective],
  lazy: true,
})
const pending = computed(() => status.value === 'pending' || status.value === 'idle')

watch(effective, (q) => router.replace({ query: destinationQueryToRoute(q) }))

const REGIONS: Region[] = ['Europe', 'Asia', 'Middle East', 'Africa', 'Americas', 'Oceania']
const BUDGETS = [
  { value: undefined, label: 'Any budget' },
  { value: 150, label: 'Under $150 / night' },
  { value: 250, label: 'Under $250 / night' },
  { value: 350, label: 'Under $350 / night' },
]
const POPULARITY = [
  { value: undefined, label: 'Any popularity' },
  { value: 85, label: 'Popular (85+)' },
  { value: 90, label: 'Very popular (90+)' },
  { value: 95, label: 'Trending (95+)' },
]

function patch(next: Partial<DestinationQuery>) {
  query.value = { ...query.value, ...next }
}
const hasFilters = computed(() => !!(query.value.search || query.value.country || query.value.region || query.value.maxPrice || query.value.minPopularity))
function reset() {
  query.value = { search: '', country: '', region: '', sort: query.value.sort }
}
</script>

<template>
  <div>
    <section class="border-b border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900/40">
      <div class="container-page py-12">
        <p class="eyebrow">Explore</p>
        <h1 class="mt-2 text-4xl font-semibold sm:text-5xl">Where to next?</h1>
        <p class="mt-3 max-w-2xl text-ink-500 dark:text-ink-400">Browse 12 hand-picked destinations. Filter by country, budget or how popular they are right now.</p>

        <div class="mt-8 grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div class="relative">
            <label for="dest-search" class="sr-only">Search destinations</label>
            <Search class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            <input id="dest-search" v-model="searchText" type="search" class="input pl-10" placeholder="Search by name, country or vibe…" />
          </div>
          <div>
            <label for="dest-country" class="sr-only">Country</label>
            <select id="dest-country" class="input" :value="query.country" @change="patch({ country: ($event.target as HTMLSelectElement).value })">
              <option value="">All countries</option>
              <option v-for="c in COUNTRIES" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
          <div>
            <label for="dest-budget" class="sr-only">Budget</label>
            <select id="dest-budget" v-model="query.maxPrice" class="input">
              <option v-for="b in BUDGETS" :key="b.label" :value="b.value">{{ b.label }}</option>
            </select>
          </div>
          <div>
            <label for="dest-popularity" class="sr-only">Popularity</label>
            <select id="dest-popularity" v-model="query.minPopularity" class="input">
              <option v-for="p in POPULARITY" :key="p.label" :value="p.value">{{ p.label }}</option>
            </select>
          </div>
          <div>
            <label for="dest-sort" class="sr-only">Sort by</label>
            <select id="dest-sort" v-model="query.sort" class="input">
              <option value="popularity">Most popular</option>
              <option value="rating">Highest rated</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by region">
          <button type="button" class="chip" :class="{ 'chip-active': !query.region }" :aria-pressed="!query.region" @click="patch({ region: '' })">All regions</button>
          <button v-for="r in REGIONS" :key="r" type="button" class="chip" :class="{ 'chip-active': query.region === r }" :aria-pressed="query.region === r" @click="patch({ region: query.region === r ? '' : r })">
            {{ r }}
          </button>
          <button v-if="hasFilters" type="button" class="btn-ghost ml-auto py-1.5 text-sm" @click="reset">
            <X class="size-4" aria-hidden="true" />Clear filters
          </button>
        </div>
      </div>
    </section>

    <section class="container-page py-10" aria-live="polite" :aria-busy="pending">
      <UiErrorState v-if="error" :retrying="pending" @retry="refresh()" />
      <div v-else-if="pending && !destinations" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="i" class="skeleton aspect-[4/5] rounded-3xl" />
      </div>
      <UiEmptyState
        v-else-if="!destinations?.length"
        :icon="MapPinOff"
        title="No destinations match"
        description="Try a different search term or loosen your filters – there’s a perfect trip out there."
      >
        <button type="button" class="btn-primary" @click="reset">Clear filters</button>
      </UiEmptyState>
      <template v-else>
        <p class="mb-5 text-sm text-ink-500">
          Showing <strong class="text-ink-900 dark:text-white">{{ destinations.length }}</strong> destination{{ destinations.length === 1 ? '' : 's' }}
        </p>
        <div class="grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3" :class="{ 'opacity-60': pending }">
          <DestinationCard v-for="d in destinations" :key="d.id" :destination="d" />
        </div>
      </template>
    </section>
  </div>
</template>
