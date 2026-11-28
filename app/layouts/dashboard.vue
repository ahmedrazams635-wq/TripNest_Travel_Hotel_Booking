<script setup lang="ts">
import { Heart, LayoutDashboard, Luggage, Settings } from 'lucide-vue-next'
import { useUserStore } from '~/stores/user'

const user = useUserStore()
const route = useRoute()
const nav = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/dashboard/bookings', label: 'Bookings', icon: Luggage },
  { to: '/dashboard/saved', label: 'Saved', icon: Heart },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
]
const isActive = (to: string) => (to === '/dashboard' ? route.path === to : route.path.startsWith(to))
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a href="#main" class="sr-only z-50 rounded-lg bg-brand-700 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
    <AppHeader />
    <main id="main" class="container-page grid flex-1 gap-8 pt-26 pb-10 lg:grid-cols-[240px_1fr] lg:pt-28">
      <aside class="lg:sticky lg:top-24 lg:self-start">
        <div class="card mb-4 hidden items-center gap-3 p-4 lg:flex">
          <span class="flex size-11 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white">{{ user.initials }}</span>
          <div class="min-w-0">
            <p class="truncate font-semibold text-ink-900 dark:text-white">{{ user.fullName }}</p>
            <p class="text-xs text-ink-500 dark:text-ink-400">{{ user.profile.tier }} member</p>
          </div>
        </div>
        <nav aria-label="Account">
          <ul class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-1 lg:px-0">
            <li v-for="item in nav" :key="item.to" class="shrink-0">
              <NuxtLink
                :to="item.to"
                class="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition"
                :class="isActive(item.to) ? 'bg-brand-700 text-white dark:bg-brand-500 dark:text-ink-950' : 'text-ink-600 hover:bg-white dark:text-ink-300 dark:hover:bg-ink-900'"
                :aria-current="isActive(item.to) ? 'page' : undefined"
              >
                <component :is="item.icon" class="size-4.5" aria-hidden="true" />
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </aside>
      <div class="min-w-0">
        <slot />
      </div>
    </main>
    <AppFooter />
    <UiToaster />
  </div>
</template>
