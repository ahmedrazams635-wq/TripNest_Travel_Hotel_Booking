<script setup lang="ts">
import { CalendarDays, ShieldCheck } from 'lucide-vue-next'
import type { Hotel } from '~/types'
import { addDays, todayISO } from '~/utils/dates'
import { formatCurrency } from '~/utils/format'
import { effectiveNightly } from '~/utils/pricing'

/** Sticky reservation card on the hotel page. Room selection is shared with the room list via v-model. */
const props = defineProps<{ hotel: Hotel }>()
const roomId = defineModel<string>('roomId', { required: true })

const { search, room, minRooms, price, problem } = useStayQuote(() => props.hotel, roomId)
const today = todayISO()
const attempted = ref(false)

watch(
  () => search.checkIn,
  (checkIn) => {
    if (search.checkOut <= checkIn) search.checkOut = addDays(checkIn, 1)
  },
)
// Suggest enough rooms for the party when guests or room type change.
watch(minRooms, (needed) => {
  if (search.rooms < needed) search.rooms = needed
})

function reserve() {
  attempted.value = true
  if (problem.value || !room.value) return
  navigateTo({
    path: `/booking/${props.hotel.slug}`,
    query: {
      room: room.value.id,
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      adults: String(search.adults),
      children: String(search.children),
      rooms: String(search.rooms),
    },
  })
}
</script>

<template>
  <div class="card p-6">
    <div class="flex items-baseline justify-between gap-2">
      <p>
        <span class="text-2xl font-bold text-ink-900 dark:text-white">{{ formatCurrency(effectiveNightly(hotel)) }}</span>
        <span class="text-sm text-ink-500"> / night from</span>
      </p>
      <UiRating :score="hotel.rating" size="sm" />
    </div>

    <form class="mt-5 space-y-4" novalidate @submit.prevent="reserve">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label for="widget-check-in" class="label">Check-in</label>
          <input id="widget-check-in" v-model="search.checkIn" type="date" class="input px-3" :min="today" />
        </div>
        <div>
          <label for="widget-check-out" class="label">Check-out</label>
          <input id="widget-check-out" v-model="search.checkOut" type="date" class="input px-3" :min="addDays(search.checkIn, 1)" />
        </div>
      </div>
      <GuestPicker v-model:adults="search.adults" v-model:children="search.children" v-model:rooms="search.rooms" />
      <div>
        <label for="widget-room" class="label">Room</label>
        <select id="widget-room" v-model="roomId" class="input">
          <option v-for="r in hotel.rooms" :key="r.id" :value="r.id">{{ r.name }} · {{ formatCurrency(r.pricePerNight) }}</option>
        </select>
      </div>

      <div v-if="price" class="rounded-2xl bg-ink-50 p-4 dark:bg-ink-800/60">
        <PriceSummary :price="price" />
      </div>

      <p v-if="problem && (attempted || problem.startsWith('Only') || problem.includes('sold out'))" role="alert" class="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
        {{ problem }}
      </p>

      <button type="submit" class="btn-accent w-full py-3 text-base">
        <CalendarDays class="size-5" aria-hidden="true" />
        Reserve now
      </button>
      <p class="flex items-center justify-center gap-1.5 text-xs text-ink-500">
        <ShieldCheck class="size-4 text-brand-600" aria-hidden="true" />
        You won’t be charged yet – demo checkout
      </p>
    </form>
  </div>
</template>
