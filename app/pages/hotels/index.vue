<script setup lang="ts">
import { BedDouble, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-vue-next'
import type { HotelQuery, HotelSort } from '~/types'
import { amenityLabel } from '~/data/amenities'
import { hotelService } from '~/services/catalogService'
import { useSearchStore } from '~/stores/search'
import { DEFAULT_PAGE_SIZE, countActiveHotelFilters, hotelQueryFromRoute, hotelQueryToRoute } from '~/utils/search'

useSeoMeta({ title: 'Hotels & stays', description: 'Compare hotels, resorts, villas and apartments by price, rating and facilities.' })

const route = useRoute()
const router = useRouter()
const search = useSearchStore()

const filters = ref<HotelQuery>(hotelQueryFromRoute(route.query))
const page = ref(1)
const layout = ref<'grid' | 'list'>('grid')
const drawerOpen = ref(false)

const destinationText = computed({
  get: () => filters.value.destination ?? '',
  set: (destination: string) => (filters.value = { ...filters.value, destination: destination || undefined }),
})
const debouncedDestination = refDebounced(destinationText, 250)
const effective = computed<HotelQuery>(() => ({ ...filters.value, destination: debouncedDestination.value || undefined }))

const { data: result, status, error, refresh } = await useAsyncData(
  'hotels',
  () => hotelService.search({ ...effective.value, page: page.value, pageSize: DEFAULT_PAGE_SIZE }),
  { watch: [effective, page], lazy: true },
)
const pending = computed(() => status.value === 'pending' || status.value === 'idle')
const initialLoading = computed(() => pending.value && (!result.value || page.value === 1))

// Filters → URL (shareable searches). Reset paging whenever the criteria change.
watch(effective, (q) => {
  page.value = 1
  if (q.destination) search.destination = q.destination
  router.replace({ query: hotelQueryToRoute(q) })
})

// URL → filters (e.g. header "Deals" link or offer cards while already on this page).
watch(
  () => route.query,
  (q) => {
    const parsed = hotelQueryFromRoute(q)
    if (JSON.stringify(hotelQueryToRoute(parsed)) !== JSON.stringify(hotelQueryToRoute(effective.value))) filters.value = parsed
  },
)

const activeCount = computed(() => countActiveHotelFilters(filters.value))

/** Removable chips for each active filter. */
const chips = computed(() => {
  const f = filters.value
  const list: { key: string; label: string; remove: () => void }[] = []
  if (f.minPrice != null || f.maxPrice != null)
    list.push({ key: 'price', label: `$${f.minPrice ?? 0} – ${f.maxPrice != null ? `$${f.maxPrice}` : 'any'}`, remove: () => update({ minPrice: undefined, maxPrice: undefined }) })
  if (f.minRating != null) list.push({ key: 'rating', label: `${f.minRating}+ rating`, remove: () => update({ minRating: undefined }) })
  for (const t of f.types ?? []) list.push({ key: `t-${t}`, label: t, remove: () => update({ types: f.types?.filter((x) => x !== t) }) })
  for (const a of f.amenities ?? []) list.push({ key: `a-${a}`, label: amenityLabel(a), remove: () => update({ amenities: f.amenities?.filter((x) => x !== a) }) })
  if (f.dealsOnly) list.push({ key: 'deals', label: 'Deals only', remove: () => update({ dealsOnly: false }) })
  return list
})

function update(next: Partial<HotelQuery>) {
  filters.value = { ...filters.value, ...next }
}
function resetFilters() {
  filters.value = { destination: filters.value.destination, sort: filters.value.sort }
}
function setSort(sort: HotelSort) {
  update({ sort })
}
</script>

<template>
  <div>
    <section class="border-b border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900/40">
      <div class="container-page py-10">
        <p class="eyebrow">Stays</p>
        <h1 class="mt-2 text-4xl font-semibold sm:text-5xl">
          <template v-if="effective.destination">Hotels in {{ effective.destination }}</template>
          <template v-else>Find your perfect stay</template>
        </h1>
        <div class="mt-6 grid gap-3 md:grid-cols-[1fr_auto]">
          <DestinationAutocomplete v-model="destinationText" label="Search hotels by destination" hide-label placeholder="Search a city, country or hotel…" />
          <div class="flex gap-2">
            <button v-if="destinationText" type="button" class="btn-secondary" @click="destinationText = ''">
              <X class="size-4" aria-hidden="true" />Clear search
            </button>
          </div>
        </div>
      </div>
    </section>

    <div class="container-page grid gap-8 py-10 lg:grid-cols-[280px_1fr]">
      <!-- Desktop filters -->
      <aside class="hidden lg:block" aria-label="Filters">
        <div class="card sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto p-5">
          <h2 class="mb-5 font-sans text-base font-semibold">Filters</h2>
          <HotelFilters :query="filters" @update="(q) => (filters = q)" @reset="resetFilters" />
        </div>
      </aside>

      <section class="min-w-0" aria-label="Results">
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p class="text-sm text-ink-500" aria-live="polite">
            <template v-if="result">
              <strong class="text-ink-900 dark:text-white">{{ result.total }}</strong> {{ result.total === 1 ? 'stay' : 'stays' }} found
            </template>
            <template v-else>Searching…</template>
          </p>
          <div class="flex items-center gap-2">
            <button type="button" class="btn-secondary lg:hidden" :aria-expanded="drawerOpen" @click="drawerOpen = true">
              <SlidersHorizontal class="size-4" aria-hidden="true" />
              Filters
              <span v-if="activeCount" class="rounded-full bg-brand-700 px-1.5 text-xs text-white">{{ activeCount }}</span>
            </button>
            <label for="hotel-sort" class="sr-only">Sort by</label>
            <select id="hotel-sort" class="input w-auto" :value="filters.sort ?? 'recommended'" @change="setSort(($event.target as HTMLSelectElement).value as HotelSort)">
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating-desc">Guest rating</option>
            </select>
            <div class="hidden rounded-xl border border-ink-200 p-1 sm:flex dark:border-ink-700" role="group" aria-label="Layout">
              <button type="button" class="rounded-lg p-1.5" :class="layout === 'grid' ? 'bg-ink-100 dark:bg-ink-800' : 'text-ink-400'" aria-label="Grid view" :aria-pressed="layout === 'grid'" @click="layout = 'grid'">
                <LayoutGrid class="size-4" aria-hidden="true" />
              </button>
              <button type="button" class="rounded-lg p-1.5" :class="layout === 'list' ? 'bg-ink-100 dark:bg-ink-800' : 'text-ink-400'" aria-label="List view" :aria-pressed="layout === 'list'" @click="layout = 'list'">
                <List class="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <ul v-if="chips.length" class="mb-5 flex flex-wrap gap-2" aria-label="Active filters">
          <li v-for="chip in chips" :key="chip.key">
            <button type="button" class="chip chip-active py-1 text-xs" :aria-label="`Remove filter ${chip.label}`" @click="chip.remove()">
              {{ chip.label }} <X class="size-3.5" aria-hidden="true" />
            </button>
          </li>
          <li><button type="button" class="px-2 py-1 text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300" @click="resetFilters">Clear all</button></li>
        </ul>

        <UiErrorState v-if="error" :retrying="pending" @retry="refresh()" />

        <div v-else-if="initialLoading" class="grid gap-6" :class="layout === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : ''" aria-busy="true">
          <HotelCardSkeleton v-for="i in 6" :key="i" />
        </div>

        <UiEmptyState
          v-else-if="!result?.items.length"
          :icon="BedDouble"
          title="No stays match your filters"
          description="Try widening your price range, removing a facility or searching a nearby destination."
        >
          <button type="button" class="btn-primary" @click="resetFilters">Clear filters</button>
          <button v-if="destinationText" type="button" class="btn-secondary" @click="destinationText = ''">Search everywhere</button>
        </UiEmptyState>

        <template v-else>
          <div class="grid gap-6" :class="layout === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : ''">
            <HotelCard v-for="h in result.items" :key="h.id" :hotel="h" :layout="layout" />
          </div>
          <div class="mt-10 flex flex-col items-center gap-3">
            <p class="text-sm text-ink-500">Showing {{ result.items.length }} of {{ result.total }}</p>
            <button v-if="result.hasMore" type="button" class="btn-secondary min-w-44" :disabled="pending" @click="page++">
              {{ pending ? 'Loading…' : 'Load more stays' }}
            </button>
          </div>
        </template>
      </section>
    </div>

    <!-- Mobile filter drawer -->
    <UiModal v-model="drawerOpen" title="Filters">
      <div class="p-5">
        <HotelFilters :query="filters" @update="(q) => (filters = q)" @reset="resetFilters" />
      </div>
      <template #footer>
        <button type="button" class="btn-primary w-full" @click="drawerOpen = false">
          Show {{ result?.total ?? '' }} stays
        </button>
      </template>
    </UiModal>
  </div>
</template>
