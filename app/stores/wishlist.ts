import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useToastStore } from './toast'

/** Saved hotels and destinations (persisted to localStorage by plugins/persist.client.ts). */
export const useWishlistStore = defineStore('wishlist', () => {
  const hotelIds = ref<string[]>([])
  const destinationIds = ref<string[]>([])

  const count = computed(() => hotelIds.value.length + destinationIds.value.length)

  const hasHotel = (id: string) => hotelIds.value.includes(id)
  const hasDestination = (id: string) => destinationIds.value.includes(id)

  function toggleHotel(id: string, name: string) {
    const toast = useToastStore()
    if (hasHotel(id)) {
      hotelIds.value = hotelIds.value.filter((x) => x !== id)
      toast.info('Removed from wishlist', name)
    } else {
      hotelIds.value = [id, ...hotelIds.value]
      toast.success('Saved to wishlist', name)
    }
  }

  function toggleDestination(id: string, name: string) {
    const toast = useToastStore()
    if (hasDestination(id)) {
      destinationIds.value = destinationIds.value.filter((x) => x !== id)
      toast.info('Removed from saved destinations', name)
    } else {
      destinationIds.value = [id, ...destinationIds.value]
      toast.success('Destination saved', name)
    }
  }

  function clear() {
    hotelIds.value = []
    destinationIds.value = []
  }

  return { hotelIds, destinationIds, count, hasHotel, hasDestination, toggleHotel, toggleDestination, clear }
})
