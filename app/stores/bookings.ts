import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Booking } from '~/types'
import { createSeedBookings } from '~/data/seedBookings'
import { bookingService, type CreateBookingInput } from '~/services/bookingService'
import { splitBookings, travelStats } from '~/utils/bookings'

export const useBookingsStore = defineStore('bookings', () => {
  const bookings = ref<Booking[]>(createSeedBookings())
  const submitting = ref(false)

  const grouped = computed(() => splitBookings(bookings.value))
  const upcoming = computed(() => grouped.value.upcoming)
  const past = computed(() => grouped.value.past)
  const stats = computed(() => travelStats(bookings.value))

  const getById = (id: string) => bookings.value.find((b) => b.id === id)

  async function create(input: CreateBookingInput): Promise<Booking> {
    submitting.value = true
    try {
      const booking = await bookingService.create(input)
      bookings.value = [booking, ...bookings.value]
      return booking
    } finally {
      submitting.value = false
    }
  }

  async function cancel(id: string): Promise<Booking> {
    const booking = getById(id)
    if (!booking) throw new Error('Booking not found')
    const updated = await bookingService.cancel(booking)
    bookings.value = bookings.value.map((b) => (b.id === id ? updated : b))
    return updated
  }

  function reset() {
    bookings.value = createSeedBookings()
  }

  return { bookings, submitting, upcoming, past, stats, getById, create, cancel, reset }
})
