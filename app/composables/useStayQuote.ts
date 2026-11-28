import type { MaybeRefOrGetter } from 'vue'
import type { Hotel } from '~/types'
import { useSearchStore } from '~/stores/search'
import { validateStayDates } from '~/utils/dates'
import { calculatePrice, evaluatePromo, roomsLeft, roomsNeeded } from '~/utils/pricing'

/**
 * Live quote for a hotel/room using the shared trip search (dates, guests, rooms).
 * Used by the hotel page booking widget and the checkout so both always agree.
 */
export function useStayQuote(hotel: MaybeRefOrGetter<Hotel | null | undefined>, roomId: MaybeRefOrGetter<string | null | undefined>, promoCode?: MaybeRefOrGetter<string>) {
  const search = useSearchStore()

  const room = computed(() => {
    const h = toValue(hotel)
    const id = toValue(roomId)
    return h?.rooms.find((r) => r.id === id) ?? null
  })

  const dates = computed(() => validateStayDates(search.checkIn, search.checkOut))
  const minRooms = computed(() => (room.value ? roomsNeeded(search.totalGuests, room.value.maxGuests) : 1))
  const available = computed(() => (room.value && dates.value.valid ? roomsLeft(room.value, search.checkIn, search.checkOut) : 0))

  const promo = computed(() => {
    const h = toValue(hotel)
    const code = toValue(promoCode) ?? ''
    return h && code ? evaluatePromo(code, h.type) : null
  })

  const price = computed(() => {
    const h = toValue(hotel)
    if (!h || !room.value || !dates.value.valid) return null
    return calculatePrice({
      nightlyRate: room.value.pricePerNight,
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      rooms: search.rooms,
      hotelDiscountPercent: h.discountPercent,
      promoPercent: promo.value?.valid ? promo.value.percent : undefined,
    })
  })

  /** First blocking problem, if any – shown next to the reserve button. */
  const problem = computed<string | null>(() => {
    if (!dates.value.valid) return dates.value.error
    if (!room.value) return 'Choose a room to continue.'
    if (search.rooms < minRooms.value) return `${room.value.name} sleeps ${room.value.maxGuests}. You need ${minRooms.value} rooms for ${search.totalGuests} guests.`
    if (available.value === 0) return 'This room is sold out for your dates. Try other dates or another room.'
    if (available.value < search.rooms) return `Only ${available.value} left for your dates.`
    return null
  })

  return { search, room, dates, minRooms, available, promo, price, problem }
}
