<script setup lang="ts">
import { CalendarDays, Users } from 'lucide-vue-next'
import type { Booking } from '~/types'
import { formatCurrency, formatDateRange, guestsLabel, pluralize } from '~/utils/format'

defineProps<{ booking: Booking; cancellable?: boolean }>()
defineEmits<{ cancel: [] }>()

const statusStyles = {
  confirmed: 'bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200',
  completed: 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200',
  cancelled: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
}
</script>

<template>
  <article class="card flex flex-col overflow-hidden sm:flex-row">
    <UiImage :src="booking.hotelImage" :alt="booking.hotelName" class="aspect-[16/9] sm:aspect-auto sm:w-48 sm:shrink-0" />
    <div class="flex flex-1 flex-col gap-4 p-5 md:flex-row md:items-center">
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize" :class="statusStyles[booking.status]">{{ booking.status }}</span>
          <span class="font-mono text-xs text-ink-500">{{ booking.reference }}</span>
        </div>
        <h3 class="mt-2 truncate font-sans text-lg font-semibold">{{ booking.hotelName }}</h3>
        <p class="text-sm text-ink-500">{{ booking.destinationName }} · {{ booking.roomName }}</p>
        <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-600 dark:text-ink-300">
          <span class="flex items-center gap-1.5"><CalendarDays class="size-4 text-ink-400" aria-hidden="true" />{{ formatDateRange(booking.checkIn, booking.checkOut) }} · {{ pluralize(booking.price.nights, 'night') }}</span>
          <span class="flex items-center gap-1.5"><Users class="size-4 text-ink-400" aria-hidden="true" />{{ guestsLabel(booking.guests.adults, booking.guests.children) }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-3 md:flex-col md:items-end">
        <p class="text-lg font-bold text-ink-900 dark:text-white" :class="{ 'line-through opacity-60': booking.status === 'cancelled' }">{{ formatCurrency(booking.price.total, true) }}</p>
        <div class="flex gap-2">
          <NuxtLink :to="`/booking/confirmation/${booking.id}`" class="btn-secondary py-2">Details</NuxtLink>
          <button v-if="cancellable" type="button" class="btn-ghost py-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50" @click="$emit('cancel')">Cancel</button>
        </div>
      </div>
    </div>
  </article>
</template>
