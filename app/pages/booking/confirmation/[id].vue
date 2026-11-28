<script setup lang="ts">
import { CalendarDays, CircleCheck, Mail, MapPin, Printer, SearchX, Users } from 'lucide-vue-next'
import { useBookingsStore } from '~/stores/bookings'
import { formatDate, formatDateRange, guestsLabel, pluralize } from '~/utils/format'

useSeoMeta({ title: 'Booking confirmation', robots: 'noindex' })

const route = useRoute()
const bookings = useBookingsStore()
const hydrated = useState<boolean>('persist-hydrated', () => false)
const booking = computed(() => bookings.getById(route.params.id as string))

const statusStyles = {
  confirmed: 'bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200',
  completed: 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200',
  cancelled: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
}

function print() {
  window.print()
}
</script>

<template>
  <div class="container-page max-w-4xl py-12">
    <div v-if="!hydrated && !booking" class="skeleton h-[520px] rounded-3xl" aria-busy="true" />

    <UiEmptyState v-else-if="!booking" :icon="SearchX" title="Booking not found" description="This booking doesn’t exist on this device. Bookings are stored in your browser in this demo.">
      <NuxtLink to="/dashboard/bookings" class="btn-primary">Go to my bookings</NuxtLink>
      <NuxtLink to="/hotels" class="btn-secondary">Find a hotel</NuxtLink>
    </UiEmptyState>

    <template v-else>
      <div v-if="booking.status === 'confirmed'" class="mb-8 text-center print:hidden">
        <div class="mx-auto flex size-16 animate-fade-up items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-200">
          <CircleCheck class="size-9" aria-hidden="true" />
        </div>
        <h1 class="mt-5 text-3xl font-semibold sm:text-4xl">You’re going to {{ booking.destinationName }}!</h1>
        <p class="mt-2 text-ink-500">
          Your booking is confirmed. A confirmation was sent to <strong class="text-ink-800 dark:text-ink-100">{{ booking.guest.email }}</strong>.
        </p>
      </div>
      <h1 v-else class="mb-8 text-3xl font-semibold">Booking details</h1>

      <article class="card overflow-hidden">
        <div class="grid sm:grid-cols-[260px_1fr]">
          <UiImage :src="booking.hotelImage" :alt="booking.hotelName" class="aspect-[4/3] sm:aspect-auto sm:h-full" />
          <div class="p-6">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <p class="text-sm text-ink-500">Reference <strong class="font-mono text-base text-ink-900 dark:text-white">{{ booking.reference }}</strong></p>
              <span class="rounded-full px-3 py-1 text-xs font-semibold capitalize" :class="statusStyles[booking.status]">{{ booking.status }}</span>
            </div>
            <h2 class="mt-3 font-sans text-2xl font-semibold">
              <NuxtLink :to="`/hotels/${booking.hotelSlug}`" class="hover:text-brand-700">{{ booking.hotelName }}</NuxtLink>
            </h2>
            <p class="mt-1 flex items-center gap-1.5 text-sm text-ink-500"><MapPin class="size-4" aria-hidden="true" />{{ booking.destinationName }}</p>
            <dl class="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div class="flex gap-3"><CalendarDays class="size-5 text-brand-600" aria-hidden="true" /><div><dt class="text-ink-500">Dates</dt><dd class="font-medium">{{ formatDateRange(booking.checkIn, booking.checkOut) }} · {{ pluralize(booking.price.nights, 'night') }}</dd></div></div>
              <div class="flex gap-3"><Users class="size-5 text-brand-600" aria-hidden="true" /><div><dt class="text-ink-500">Guests</dt><dd class="font-medium">{{ guestsLabel(booking.guests.adults, booking.guests.children) }}</dd></div></div>
              <div class="flex gap-3"><CircleCheck class="size-5 text-brand-600" aria-hidden="true" /><div><dt class="text-ink-500">Room</dt><dd class="font-medium">{{ booking.rooms }} × {{ booking.roomName }}</dd></div></div>
              <div class="flex gap-3"><Mail class="size-5 text-brand-600" aria-hidden="true" /><div><dt class="text-ink-500">Lead guest</dt><dd class="font-medium">{{ booking.guest.firstName }} {{ booking.guest.lastName }}</dd></div></div>
            </dl>
          </div>
        </div>
        <div class="grid gap-6 border-t border-ink-100 p-6 sm:grid-cols-2 dark:border-ink-800">
          <div class="text-sm">
            <h3 class="font-sans font-semibold">Payment</h3>
            <p class="mt-2 text-ink-500">Paid with card ending •••• {{ booking.paymentLast4 }} (demo)</p>
            <p class="text-ink-500">Booked on {{ formatDate(booking.createdAt.slice(0, 10)) }}</p>
            <p v-if="booking.guest.specialRequests" class="mt-3 text-ink-500"><span class="font-medium text-ink-700 dark:text-ink-200">Requests:</span> {{ booking.guest.specialRequests }}</p>
          </div>
          <PriceSummary :price="booking.price" />
        </div>
      </article>

      <div class="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
        <NuxtLink to="/dashboard/bookings" class="btn-primary">View my bookings</NuxtLink>
        <button type="button" class="btn-secondary" @click="print"><Printer class="size-4" aria-hidden="true" />Print confirmation</button>
        <NuxtLink to="/" class="btn-ghost">Back to home</NuxtLink>
      </div>
    </template>
  </div>
</template>
