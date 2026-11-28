<script setup lang="ts">
import { Heart, LayoutDashboard, Luggage, Menu, Settings, X } from 'lucide-vue-next'
import { useUserStore } from '~/stores/user'
import { useWishlistStore } from '~/stores/wishlist'

/** On the homepage the header floats transparently over the hero until the user scrolls. */
const props = withDefaults(defineProps<{ transparent?: boolean }>(), { transparent: false })

const route = useRoute()
const user = useUserStore()
const wishlist = useWishlistStore()
const menuOpen = ref(false)
const { y } = useWindowScroll()
const solid = computed(() => !props.transparent || y.value > 40 || menuOpen.value)

const links = [
  { to: '/destinations', label: 'Destinations' },
  { to: '/hotels', label: 'Hotels' },
  { to: '/packages', label: 'Packages' },
  { to: '/hotels?deals=1', label: 'Deals' },
]

const isActive = (to: string) => {
  const [path, query] = to.split('?')
  if (query) return route.path === path && route.query.deals === '1'
  return route.path.startsWith(path!) && !(path === '/hotels' && route.query.deals === '1')
}

watch(() => route.fullPath, () => (menuOpen.value = false))
onKeyStroke('Escape', () => (menuOpen.value = false))
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-40 transition-colors duration-300"
    :class="solid ? 'border-b border-ink-200/70 bg-white/85 backdrop-blur-xl dark:border-ink-800 dark:bg-ink-950/85' : 'bg-transparent'"
  >
    <nav class="container-page flex h-16 items-center justify-between gap-4 lg:h-18" aria-label="Main">
      <NuxtLink to="/" class="flex items-center gap-2" aria-label="TripNest home">
        <img src="/favicon.svg" alt="" class="size-8" width="32" height="32" />
        <span class="font-display text-xl font-semibold" :class="solid ? 'text-ink-900 dark:text-white' : 'text-white'">TripNest</span>
      </NuxtLink>

      <ul class="hidden items-center gap-1 md:flex">
        <li v-for="link in links" :key="link.to">
          <NuxtLink
            :to="link.to"
            class="rounded-lg px-3 py-2 text-sm font-medium transition"
            :class="[
              solid ? 'text-ink-600 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white' : 'text-white/85 hover:text-white',
              isActive(link.to) && (solid ? 'bg-ink-100 text-ink-900 dark:bg-ink-800 dark:text-white' : 'bg-white/15 text-white'),
            ]"
            :aria-current="isActive(link.to) ? 'page' : undefined"
          >
            {{ link.label }}
          </NuxtLink>
        </li>
      </ul>

      <div class="flex items-center gap-1" :class="solid ? '' : 'text-white [&_.btn-ghost]:text-white [&_.btn-ghost:hover]:bg-white/10'">
        <ThemeToggle />
        <NuxtLink to="/dashboard/saved" class="btn-ghost relative p-2.5" :aria-label="`Wishlist, ${wishlist.count} saved`">
          <Heart class="size-5" aria-hidden="true" />
          <ClientOnly>
            <span v-if="wishlist.count" class="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-accent-500 text-[10px] font-bold text-white">
              {{ wishlist.count }}
            </span>
          </ClientOnly>
        </NuxtLink>
        <NuxtLink to="/dashboard" class="ml-1 hidden items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm font-medium transition sm:flex" :class="solid ? 'border-ink-200 hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-800' : 'border-white/30 text-white hover:bg-white/10'">
          <span class="flex size-7 items-center justify-center rounded-full bg-brand-700 text-xs font-semibold text-white">{{ user.initials }}</span>
          My trips
        </NuxtLink>
        <button
          type="button"
          class="btn-ghost p-2.5 md:hidden"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
          @click="menuOpen = !menuOpen"
        >
          <X v-if="menuOpen" class="size-5" aria-hidden="true" />
          <Menu v-else class="size-5" aria-hidden="true" />
        </button>
      </div>
    </nav>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <div v-if="menuOpen" id="mobile-menu" class="border-t border-ink-200 bg-white px-4 pt-2 pb-6 shadow-lift md:hidden dark:border-ink-800 dark:bg-ink-950">
        <ul class="flex flex-col">
          <li v-for="link in links" :key="link.to">
            <NuxtLink :to="link.to" class="block rounded-xl px-3 py-3 text-base font-medium text-ink-800 hover:bg-ink-50 dark:text-ink-100 dark:hover:bg-ink-900">
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
        <div class="mt-3 grid grid-cols-3 gap-2 border-t border-ink-100 pt-4 dark:border-ink-800">
          <NuxtLink to="/dashboard" class="btn-secondary flex-col gap-1 py-3 text-xs"><LayoutDashboard class="size-5" aria-hidden="true" />Dashboard</NuxtLink>
          <NuxtLink to="/dashboard/bookings" class="btn-secondary flex-col gap-1 py-3 text-xs"><Luggage class="size-5" aria-hidden="true" />Bookings</NuxtLink>
          <NuxtLink to="/dashboard/settings" class="btn-secondary flex-col gap-1 py-3 text-xs"><Settings class="size-5" aria-hidden="true" />Settings</NuxtLink>
        </div>
      </div>
    </Transition>
  </header>
</template>
