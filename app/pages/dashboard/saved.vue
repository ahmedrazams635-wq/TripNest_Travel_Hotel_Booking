<script setup lang="ts">
import { Heart, MapPin } from 'lucide-vue-next'
import { DESTINATIONS } from '~/data/destinations'
import { hotelService } from '~/services/catalogService'
import { useWishlistStore } from '~/stores/wishlist'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Saved', robots: 'noindex' })

const wishlist = useWishlistStore()
const hydrated = useState<boolean>('persist-hydrated', () => false)
const tab = ref<'hotels' | 'destinations'>('hotels')

// Hotels are fetched through the API layer so a real backend can return fresh prices.
const { data: hotels, status, error, refresh } = useAsyncData('saved-hotels', () => hotelService.getByIds([...wishlist.hotelIds]), {
  watch: [() => wishlist.hotelIds.length, hydrated],
  server: false,
})
// Keep the list order (most recently saved first) and drop items as soon as they're un-saved.
const savedHotels = computed(() =>
  wishlist.hotelIds.map((id) => hotels.value?.find((h) => h.id === id)).filter((h): h is NonNullable<typeof h> => !!h),
)
const savedDestinations = computed(() =>
  wishlist.destinationIds.map((id) => DESTINATIONS.find((d) => d.id === id)).filter((d): d is NonNullable<typeof d> => !!d),
)
const loading = computed(() => !hydrated.value || (status.value === 'pending' && !hotels.value))
</script>

<template>
  <div>
    <h1 class="text-3xl font-semibold">Saved</h1>
    <p class="mt-1 text-ink-500">Your wishlist of hotels and destinations, kept on this device.</p>

    <div class="mt-6 inline-flex rounded-xl border border-ink-200 bg-white p-1 dark:border-ink-800 dark:bg-ink-900" role="tablist" aria-label="Saved items">
      <button
        type="button"
        role="tab"
        :aria-selected="tab === 'hotels'"
        class="rounded-lg px-4 py-2 text-sm font-semibold transition"
        :class="tab === 'hotels' ? 'bg-brand-700 text-white dark:bg-brand-500 dark:text-ink-950' : 'text-ink-600 dark:text-ink-300'"
        @click="tab = 'hotels'"
      >
        Hotels ({{ wishlist.hotelIds.length }})
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="tab === 'destinations'"
        class="rounded-lg px-4 py-2 text-sm font-semibold transition"
        :class="tab === 'destinations' ? 'bg-brand-700 text-white dark:bg-brand-500 dark:text-ink-950' : 'text-ink-600 dark:text-ink-300'"
        @click="tab = 'destinations'"
      >
        Destinations ({{ wishlist.destinationIds.length }})
      </button>
    </div>

    <div class="mt-6" role="tabpanel">
      <template v-if="tab === 'hotels'">
        <UiErrorState v-if="error" :retrying="status === 'pending'" @retry="refresh()" />
        <div v-else-if="loading" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"><HotelCardSkeleton v-for="i in 3" :key="i" /></div>
        <UiEmptyState v-else-if="!savedHotels.length" :icon="Heart" title="No saved hotels" description="Tap the heart on any hotel to save it for later.">
          <NuxtLink to="/hotels" class="btn-primary">Browse hotels</NuxtLink>
        </UiEmptyState>
        <TransitionGroup v-else tag="div" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" leave-active-class="transition duration-200" leave-to-class="scale-95 opacity-0">
          <HotelCard v-for="h in savedHotels" :key="h.id" :hotel="h" />
        </TransitionGroup>
      </template>

      <template v-else>
        <UiEmptyState v-if="!savedDestinations.length" :icon="MapPin" title="No saved destinations" description="Save destinations you’re dreaming about and come back when you’re ready to book.">
          <NuxtLink to="/destinations" class="btn-primary">Explore destinations</NuxtLink>
        </UiEmptyState>
        <div v-else class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <DestinationCard v-for="d in savedDestinations" :key="d.id" :destination="d" />
        </div>
      </template>
    </div>
  </div>
</template>
