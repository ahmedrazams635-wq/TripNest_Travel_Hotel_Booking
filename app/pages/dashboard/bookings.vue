<script setup lang="ts">
import { History, Luggage } from 'lucide-vue-next'
import type { Booking } from '~/types'
import { useBookingsStore } from '~/stores/bookings'
import { useToastStore } from '~/stores/toast'
import { formatDateRange } from '~/utils/format'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'My bookings', robots: 'noindex' })

const bookings = useBookingsStore()
const toast = useToastStore()
const route = useRoute()
const router = useRouter()

type Tab = 'upcoming' | 'past'
const tab = computed<Tab>({
  get: () => (route.query.tab === 'past' ? 'past' : 'upcoming'),
  set: (value) => router.replace({ query: value === 'past' ? { tab: 'past' } : {} }),
})
const list = computed(() => (tab.value === 'upcoming' ? bookings.upcoming : bookings.past))

const toCancel = ref<Booking | null>(null)
const confirmOpen = ref(false)
const cancelling = ref(false)

function askCancel(b: Booking) {
  toCancel.value = b
  confirmOpen.value = true
}

async function confirmCancel() {
  if (!toCancel.value) return
  cancelling.value = true
  try {
    const updated = await bookings.cancel(toCancel.value.id)
    toast.success('Booking cancelled', `${updated.hotelName} · ${updated.reference}`)
    confirmOpen.value = false
  } catch (e) {
    toast.error('Could not cancel booking', e instanceof Error ? e.message : undefined)
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="text-3xl font-semibold">My bookings</h1>
    <div class="mt-6 inline-flex rounded-xl border border-ink-200 bg-white p-1 dark:border-ink-800 dark:bg-ink-900" role="tablist" aria-label="Booking lists">
      <button
        v-for="t in [{ id: 'upcoming', label: `Upcoming (${bookings.upcoming.length})` }, { id: 'past', label: `Past & cancelled (${bookings.past.length})` }]"
        :id="`tab-${t.id}`"
        :key="t.id"
        type="button"
        role="tab"
        :aria-selected="tab === t.id"
        aria-controls="booking-panel"
        class="rounded-lg px-4 py-2 text-sm font-semibold transition"
        :class="tab === t.id ? 'bg-brand-700 text-white dark:bg-brand-500 dark:text-ink-950' : 'text-ink-600 hover:text-ink-900 dark:text-ink-300'"
        @click="tab = t.id as Tab"
      >
        {{ t.label }}
      </button>
    </div>

    <div id="booking-panel" role="tabpanel" :aria-labelledby="`tab-${tab}`" class="mt-6 space-y-4">
      <BookingListItem v-for="b in list" :key="b.id" :booking="b" :cancellable="tab === 'upcoming'" @cancel="askCancel(b)" />
      <UiEmptyState
        v-if="!list.length"
        :icon="tab === 'upcoming' ? Luggage : History"
        :title="tab === 'upcoming' ? 'No upcoming trips' : 'No past bookings yet'"
        :description="tab === 'upcoming' ? 'Your next adventure is a search away.' : 'Completed and cancelled stays will appear here.'"
      >
        <NuxtLink to="/hotels" class="btn-primary">Find a hotel</NuxtLink>
      </UiEmptyState>
    </div>

    <UiModal v-model="confirmOpen" title="Cancel this booking?">
      <div v-if="toCancel" class="p-5 text-sm text-ink-600 dark:text-ink-300">
        <p>
          You’re about to cancel <strong class="text-ink-900 dark:text-white">{{ toCancel.hotelName }}</strong> ({{ formatDateRange(toCancel.checkIn, toCancel.checkOut) }}).
        </p>
        <p class="mt-2">In this demo, cancellations are free and refunded instantly. This can’t be undone.</p>
      </div>
      <template #footer>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn-secondary" @click="confirmOpen = false">Keep booking</button>
          <button type="button" class="btn bg-red-600 text-white hover:bg-red-700" :disabled="cancelling" @click="confirmCancel">
            {{ cancelling ? 'Cancelling…' : 'Yes, cancel' }}
          </button>
        </div>
      </template>
    </UiModal>
  </div>
</template>
