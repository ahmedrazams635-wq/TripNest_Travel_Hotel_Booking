import { watch } from 'vue'
import { useBookingsStore } from '~/stores/bookings'
import { useThemeStore } from '~/stores/theme'
import { useUserStore } from '~/stores/user'
import { useWishlistStore } from '~/stores/wishlist'

const KEYS = {
  wishlist: 'tripnest-wishlist',
  bookings: 'tripnest-bookings',
  user: 'tripnest-user',
} as const

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* quota exceeded or storage disabled – the app keeps working in memory */
  }
}

/**
 * Restores persisted state after the app has mounted, so the first client render
 * matches the server HTML (no hydration mismatches), then saves on every change.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const hydrated = useState<boolean>('persist-hydrated', () => false)

  nuxtApp.hook('app:mounted', () => {
    const wishlist = useWishlistStore()
    const bookings = useBookingsStore()
    const user = useUserStore()
    useThemeStore().init()

    const savedWishlist = read<{ hotelIds: string[]; destinationIds: string[] }>(KEYS.wishlist)
    if (savedWishlist) {
      wishlist.hotelIds = savedWishlist.hotelIds ?? []
      wishlist.destinationIds = savedWishlist.destinationIds ?? []
    }

    const savedBookings = read<typeof bookings.bookings>(KEYS.bookings)
    if (Array.isArray(savedBookings)) bookings.bookings = savedBookings

    const savedUser = read<{ profile: typeof user.profile; preferences: typeof user.preferences; newsletterEmail: string | null }>(KEYS.user)
    if (savedUser) {
      user.profile = { ...user.profile, ...savedUser.profile }
      user.preferences = { ...user.preferences, ...savedUser.preferences }
      user.newsletterEmail = savedUser.newsletterEmail ?? null
    }

    hydrated.value = true

    watch(
      () => ({ hotelIds: wishlist.hotelIds, destinationIds: wishlist.destinationIds }),
      (value) => write(KEYS.wishlist, value),
      { deep: true },
    )
    watch(() => bookings.bookings, (value) => write(KEYS.bookings, value), { deep: true })
    watch(
      () => ({ profile: user.profile, preferences: user.preferences, newsletterEmail: user.newsletterEmail }),
      (value) => write(KEYS.user, value),
      { deep: true },
    )
  })
})
