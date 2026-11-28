import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { UserPreferences, UserProfile } from '~/types'
import { DEFAULT_PROFILE } from '~/data/content'

const DEFAULT_PREFERENCES: UserPreferences = {
  emailDeals: true,
  tripReminders: true,
  priceAlerts: false,
  currency: 'USD',
}

/** Demo traveller account (no real authentication in this portfolio build). */
export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile>({ ...DEFAULT_PROFILE })
  const preferences = ref<UserPreferences>({ ...DEFAULT_PREFERENCES })
  const newsletterEmail = ref<string | null>(null)

  const fullName = computed(() => `${profile.value.firstName} ${profile.value.lastName}`)
  const initials = computed(() => `${profile.value.firstName[0] ?? ''}${profile.value.lastName[0] ?? ''}`.toUpperCase())

  function updateProfile(next: Partial<UserProfile>) {
    profile.value = { ...profile.value, ...next }
  }

  function updatePreferences(next: Partial<UserPreferences>) {
    preferences.value = { ...preferences.value, ...next }
  }

  function subscribe(email: string) {
    newsletterEmail.value = email
  }

  function reset() {
    profile.value = { ...DEFAULT_PROFILE }
    preferences.value = { ...DEFAULT_PREFERENCES }
    newsletterEmail.value = null
  }

  return { profile, preferences, newsletterEmail, fullName, initials, updateProfile, updatePreferences, subscribe, reset }
})
