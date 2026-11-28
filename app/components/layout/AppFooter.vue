<script setup lang="ts">
import { Headphones, Mail, ShieldCheck } from 'lucide-vue-next'

const year = new Date().getFullYear()
const columns = [
  {
    title: 'Explore',
    links: [
      { to: '/destinations', label: 'Destinations' },
      { to: '/hotels', label: 'Hotels' },
      { to: '/packages', label: 'Travel packages' },
      { to: '/hotels?deals=1', label: 'Deals & offers' },
    ],
  },
  {
    title: 'Your account',
    links: [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/dashboard/bookings', label: 'My bookings' },
      { to: '/dashboard/saved', label: 'Wishlist' },
      { to: '/dashboard/settings', label: 'Settings' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/info/about', label: 'About TripNest' },
      { to: '/info/help', label: 'Help centre' },
      { to: '/info/terms', label: 'Booking terms' },
      { to: '/info/privacy', label: 'Privacy' },
    ],
  },
]
</script>

<template>
  <footer class="mt-24 border-t border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-950">
    <div class="container-page grid gap-12 py-14 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
      <div class="max-w-sm">
        <NuxtLink to="/" class="flex items-center gap-2">
          <img src="/favicon.svg" alt="" class="size-8" width="32" height="32" />
          <span class="font-display text-xl font-semibold text-ink-900 dark:text-white">TripNest</span>
        </NuxtLink>
        <p class="mt-4 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
          Hand-picked stays in the world’s most inspiring places. Compare rooms, see every fee up front and keep your trips in one calm place.
        </p>
        <ul class="mt-6 space-y-2 text-sm text-ink-600 dark:text-ink-300">
          <li class="flex items-center gap-2"><ShieldCheck class="size-4 text-brand-600" aria-hidden="true" />Price shown is the price you pay</li>
          <li class="flex items-center gap-2"><Headphones class="size-4 text-brand-600" aria-hidden="true" />24/7 traveller support</li>
          <li class="flex items-center gap-2"><Mail class="size-4 text-brand-600" aria-hidden="true" /><a href="mailto:hello@tripnest.example" class="hover:text-brand-700">hello@tripnest.example</a></li>
        </ul>
      </div>
      <nav v-for="col in columns" :key="col.title" :aria-label="col.title">
        <h2 class="font-sans text-sm font-semibold text-ink-900 dark:text-white">{{ col.title }}</h2>
        <ul class="mt-4 space-y-3">
          <li v-for="link in col.links" :key="link.to">
            <NuxtLink :to="link.to" class="text-sm text-ink-500 transition hover:text-brand-700 dark:text-ink-400 dark:hover:text-brand-300">{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </div>
    <div class="border-t border-ink-100 dark:border-ink-900">
      <div class="container-page flex flex-col gap-2 py-6 text-xs text-ink-400 sm:flex-row sm:justify-between">
        <p>© {{ year }} TripNest. Portfolio project – demo data only, no real bookings or payments.</p>
        <p>Photography via Unsplash.</p>
      </div>
    </div>
  </footer>
</template>
