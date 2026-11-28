<script setup lang="ts">
import { Flame, Star } from 'lucide-vue-next'
import type { Destination } from '~/types'
import { formatCurrency } from '~/utils/format'

withDefaults(defineProps<{ destination: Destination; size?: 'md' | 'lg' }>(), { size: 'md' })
</script>

<template>
  <article
    class="group relative isolate flex flex-col justify-end overflow-hidden rounded-3xl p-5 text-white shadow-card"
    :class="size === 'lg' ? 'aspect-[4/5] sm:aspect-[3/4]' : 'aspect-[4/5]'"
  >
    <UiImage :src="destination.heroImage" :alt="`${destination.name}, ${destination.country}`" fill class="-z-10" img-class="group-hover:scale-105" />
    <div class="absolute inset-0 -z-10 bg-linear-to-t from-ink-950/85 via-ink-950/20 to-transparent" aria-hidden="true" />
    <div class="absolute top-4 right-4 left-4 z-10 flex items-start justify-between">
      <span v-if="destination.popularity >= 90" class="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink-800 backdrop-blur">
        <Flame class="size-3.5 text-accent-500" aria-hidden="true" />Trending
      </span>
      <span v-else />
      <WishlistButton :id="destination.id" :name="destination.name" kind="destination" />
    </div>
    <p class="text-xs font-medium tracking-wide text-white/75 uppercase">{{ destination.country }}</p>
    <h3 class="mt-1 text-2xl font-semibold text-white">
      <!-- Stretched link (positioned against the article) keeps the wishlist button a separate, valid control. -->
      <NuxtLink :to="`/destinations/${destination.slug}`" class="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-4 focus-visible:after:ring-brand-400">
        {{ destination.name }}
      </NuxtLink>
    </h3>
    <p class="mt-1 line-clamp-1 text-sm text-white/80">{{ destination.tagline }}</p>
    <div class="mt-3 flex items-center gap-3 text-sm">
      <span class="inline-flex items-center gap-1"><Star class="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />{{ destination.rating.toFixed(1) }}</span>
      <span class="text-white/50" aria-hidden="true">•</span>
      <span>Avg. <strong>{{ formatCurrency(destination.avgNightlyPrice) }}</strong> / night</span>
    </div>
  </article>
</template>
