<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import { useSearchStore } from '~/stores/search'
import { addDays, todayISO, validateStayDates } from '~/utils/dates'

/** Destination + dates + guests search used on the homepage hero and destination pages. */
withDefaults(defineProps<{ variant?: 'hero' | 'inline' }>(), { variant: 'hero' })

const search = useSearchStore()
const error = ref<string | null>(null)
const today = todayISO()
const minCheckOut = computed(() => addDays(search.checkIn, 1))

// Keep check-out after check-in when the traveller moves the start date.
watch(
  () => search.checkIn,
  (checkIn) => {
    if (search.checkOut <= checkIn) search.checkOut = addDays(checkIn, 1)
  },
)

function submit() {
  const result = validateStayDates(search.checkIn, search.checkOut)
  error.value = result.error
  if (!result.valid) return
  navigateTo({ path: '/hotels', query: search.destination ? { destination: search.destination } : {} })
}
</script>

<template>
  <form
    role="search"
    aria-label="Find hotels"
    class="grid gap-3 rounded-3xl bg-white p-3 shadow-lift sm:p-4 dark:bg-ink-900"
    :class="variant === 'hero' ? 'lg:grid-cols-[1.5fr_1fr_1fr_1.2fr_auto] lg:items-end' : 'md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1.2fr_auto] xl:items-end'"
    novalidate
    @submit.prevent="submit"
  >
    <DestinationAutocomplete v-model="search.destination" />
    <div>
      <label for="search-check-in" class="label">Check-in</label>
      <input id="search-check-in" v-model="search.checkIn" type="date" class="input" :min="today" required />
    </div>
    <div>
      <label for="search-check-out" class="label">Check-out</label>
      <input id="search-check-out" v-model="search.checkOut" type="date" class="input" :min="minCheckOut" required />
    </div>
    <GuestPicker v-model:adults="search.adults" v-model:children="search.children" v-model:rooms="search.rooms" />
    <button type="submit" class="btn-accent h-[42px] px-6">
      <Search class="size-4.5" aria-hidden="true" />
      Search
    </button>
    <p v-if="error" role="alert" class="field-error lg:col-span-5">{{ error }}</p>
  </form>
</template>
