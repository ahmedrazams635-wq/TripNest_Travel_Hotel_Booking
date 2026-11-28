<script setup lang="ts">
import { Monitor, Moon, Sun } from 'lucide-vue-next'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import type { ThemeMode, UserPreferences } from '~/types'
import { COUNTRY_OPTIONS } from '~/data/content'
import { useBookingsStore } from '~/stores/bookings'
import { useThemeStore } from '~/stores/theme'
import { useToastStore } from '~/stores/toast'
import { useUserStore } from '~/stores/user'
import { useWishlistStore } from '~/stores/wishlist'
import { profileSchema } from '~/utils/validation'

definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Account settings', robots: 'noindex' })

const user = useUserStore()
const theme = useThemeStore()
const toast = useToastStore()
const bookings = useBookingsStore()
const wishlist = useWishlistStore()
const hydrated = useState<boolean>('persist-hydrated', () => false)

const { defineField, errors, handleSubmit, resetForm, meta, isSubmitting } = useForm({
  validationSchema: toTypedSchema(profileSchema),
  initialValues: { ...user.profile },
})
const [firstName, firstNameAttrs] = defineField('firstName')
const [lastName, lastNameAttrs] = defineField('lastName')
const [email, emailAttrs] = defineField('email')
const [phone, phoneAttrs] = defineField('phone')
const [country, countryAttrs] = defineField('country')

// Refill the form once the saved profile has been restored from storage.
watch(hydrated, (ready) => ready && resetForm({ values: { ...user.profile } }), { immediate: true })

const saveProfile = handleSubmit(async (values) => {
  await new Promise((r) => setTimeout(r, 400)) // simulated API call
  user.updateProfile(values)
  resetForm({ values })
  toast.success('Profile updated')
})

const preferenceItems: { key: Exclude<keyof UserPreferences, 'currency'>; label: string; hint: string }[] = [
  { key: 'emailDeals', label: 'Deals & offers', hint: 'Members-only prices and seasonal sales.' },
  { key: 'tripReminders', label: 'Trip reminders', hint: 'Check-in details and packing tips before you go.' },
  { key: 'priceAlerts', label: 'Price alerts', hint: 'When a saved hotel drops in price.' },
]
function togglePreference(key: Exclude<keyof UserPreferences, 'currency'>) {
  user.updatePreferences({ [key]: !user.preferences[key] })
  toast.info('Preferences saved')
}

const themes: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'auto', label: 'System', icon: Monitor },
]

const resetOpen = ref(false)
function resetDemo() {
  user.reset()
  bookings.reset()
  wishlist.clear()
  resetForm({ values: { ...user.profile } })
  resetOpen.value = false
  toast.success('Demo data reset', 'Profile, bookings and wishlist restored to defaults.')
}
</script>

<template>
  <div class="space-y-8">
    <h1 class="text-3xl font-semibold">Account settings</h1>

    <section class="card p-6" aria-labelledby="profile-title">
      <h2 id="profile-title" class="font-sans text-lg font-semibold">Profile</h2>
      <p class="text-sm text-ink-500">Used to prefill your bookings.</p>
      <form class="mt-5 grid gap-4 sm:grid-cols-2" novalidate @submit="saveProfile">
        <div>
          <label for="s-first" class="label">First name</label>
          <input id="s-first" v-model="firstName" v-bind="firstNameAttrs" class="input" :class="{ 'input-error': errors.firstName }" autocomplete="given-name" :aria-invalid="!!errors.firstName" />
          <p v-if="errors.firstName" class="field-error">{{ errors.firstName }}</p>
        </div>
        <div>
          <label for="s-last" class="label">Last name</label>
          <input id="s-last" v-model="lastName" v-bind="lastNameAttrs" class="input" :class="{ 'input-error': errors.lastName }" autocomplete="family-name" :aria-invalid="!!errors.lastName" />
          <p v-if="errors.lastName" class="field-error">{{ errors.lastName }}</p>
        </div>
        <div>
          <label for="s-email" class="label">Email</label>
          <input id="s-email" v-model="email" v-bind="emailAttrs" type="email" class="input" :class="{ 'input-error': errors.email }" autocomplete="email" :aria-invalid="!!errors.email" />
          <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
        </div>
        <div>
          <label for="s-phone" class="label">Phone</label>
          <input id="s-phone" v-model="phone" v-bind="phoneAttrs" type="tel" class="input" :class="{ 'input-error': errors.phone }" autocomplete="tel" :aria-invalid="!!errors.phone" />
          <p v-if="errors.phone" class="field-error">{{ errors.phone }}</p>
        </div>
        <div>
          <label for="s-country" class="label">Country</label>
          <select id="s-country" v-model="country" v-bind="countryAttrs" class="input" :class="{ 'input-error': errors.country }">
            <option v-for="c in COUNTRY_OPTIONS" :key="c" :value="c">{{ c }}</option>
          </select>
          <p v-if="errors.country" class="field-error">{{ errors.country }}</p>
        </div>
        <div class="flex items-end justify-end gap-2 sm:col-span-2">
          <button type="button" class="btn-ghost" :disabled="!meta.dirty" @click="resetForm({ values: { ...user.profile } })">Discard</button>
          <button type="submit" class="btn-primary" :disabled="!meta.dirty || isSubmitting">{{ isSubmitting ? 'Saving…' : 'Save changes' }}</button>
        </div>
      </form>
    </section>

    <section class="card p-6" aria-labelledby="appearance-title">
      <h2 id="appearance-title" class="font-sans text-lg font-semibold">Appearance</h2>
      <div class="mt-4 grid max-w-md grid-cols-3 gap-3" role="radiogroup" aria-label="Theme">
        <button
          v-for="t in themes"
          :key="t.value"
          type="button"
          role="radio"
          :aria-checked="theme.mode === t.value"
          class="flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-sm font-medium transition"
          :class="theme.mode === t.value ? 'border-brand-600 bg-brand-50 text-brand-800 dark:border-brand-400 dark:bg-brand-950 dark:text-brand-200' : 'border-ink-200 hover:border-ink-300 dark:border-ink-700'"
          @click="theme.setMode(t.value)"
        >
          <component :is="t.icon" class="size-5" aria-hidden="true" />{{ t.label }}
        </button>
      </div>
    </section>

    <section class="card p-6" aria-labelledby="notifications-title">
      <h2 id="notifications-title" class="font-sans text-lg font-semibold">Email notifications</h2>
      <ul class="mt-4 divide-y divide-ink-100 dark:divide-ink-800">
        <li v-for="p in preferenceItems" :key="p.key" class="flex items-center justify-between gap-4 py-4">
          <div>
            <p :id="`pref-${p.key}`" class="text-sm font-medium text-ink-900 dark:text-white">{{ p.label }}</p>
            <p class="text-sm text-ink-500">{{ p.hint }}</p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="user.preferences[p.key]"
            :aria-labelledby="`pref-${p.key}`"
            class="relative h-6 w-11 shrink-0 rounded-full transition"
            :class="user.preferences[p.key] ? 'bg-brand-600' : 'bg-ink-300 dark:bg-ink-700'"
            @click="togglePreference(p.key)"
          >
            <span class="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition" :class="{ 'translate-x-5': user.preferences[p.key] }" />
          </button>
        </li>
      </ul>
    </section>

    <section class="card border-red-200 p-6 dark:border-red-900/60" aria-labelledby="danger-title">
      <h2 id="danger-title" class="font-sans text-lg font-semibold text-red-700 dark:text-red-400">Reset demo data</h2>
      <p class="mt-1 text-sm text-ink-500">Restores the sample profile, bookings and an empty wishlist on this device.</p>
      <button type="button" class="btn mt-4 border border-red-300 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/50" @click="resetOpen = true">Reset demo data</button>
    </section>

    <UiModal v-model="resetOpen" title="Reset all demo data?">
      <p class="p-5 text-sm text-ink-600 dark:text-ink-300">Your profile changes, new bookings and wishlist on this device will be replaced with the defaults.</p>
      <template #footer>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn-secondary" @click="resetOpen = false">Cancel</button>
          <button type="button" class="btn bg-red-600 text-white hover:bg-red-700" @click="resetDemo">Reset</button>
        </div>
      </template>
    </UiModal>
  </div>
</template>
