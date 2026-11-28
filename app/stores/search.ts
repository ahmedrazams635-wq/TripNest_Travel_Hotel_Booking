import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { defaultStay, nightsBetween } from '~/utils/dates'

/** The traveller's current trip intent, shared by the hero search, hotel listing and booking widget. */
export const useSearchStore = defineStore('search', () => {
  const initial = defaultStay()
  const destination = ref('')
  const checkIn = ref(initial.checkIn)
  const checkOut = ref(initial.checkOut)
  const adults = ref(2)
  const children = ref(0)
  const rooms = ref(1)

  const nights = computed(() => nightsBetween(checkIn.value, checkOut.value))
  const totalGuests = computed(() => adults.value + children.value)

  function setDates(inDate: string, outDate: string) {
    checkIn.value = inDate
    checkOut.value = outDate
  }

  function setGuests(next: { adults?: number; children?: number; rooms?: number }) {
    if (next.adults != null) adults.value = Math.min(16, Math.max(1, next.adults))
    if (next.children != null) children.value = Math.min(8, Math.max(0, next.children))
    if (next.rooms != null) rooms.value = Math.min(8, Math.max(1, next.rooms))
  }

  return { destination, checkIn, checkOut, adults, children, rooms, nights, totalGuests, setDates, setGuests }
})
