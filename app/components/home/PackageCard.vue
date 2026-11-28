<script setup lang="ts">
import { Moon, Star } from 'lucide-vue-next'
import type { TravelPackage } from '~/types'
import { formatCurrency } from '~/utils/format'

defineProps<{ pkg: TravelPackage }>()
defineEmits<{ open: [] }>()
</script>

<template>
  <article class="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
    <div class="relative">
      <UiImage :src="pkg.image" :alt="pkg.title" class="aspect-[16/11]" img-class="group-hover:scale-105" />
      <span v-if="pkg.badge" class="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink-900 shadow-sm">{{ pkg.badge }}</span>
    </div>
    <div class="flex flex-1 flex-col p-5">
      <div class="flex items-center justify-between text-xs font-medium text-ink-500 dark:text-ink-400">
        <span class="inline-flex items-center gap-1"><Moon class="size-3.5" aria-hidden="true" />{{ pkg.nights }} nights · {{ pkg.destinationName }}</span>
        <span class="inline-flex items-center gap-1"><Star class="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />{{ pkg.rating.toFixed(1) }}</span>
      </div>
      <h3 class="mt-2 font-sans text-lg font-semibold">{{ pkg.title }}</h3>
      <ul class="mt-3 space-y-1 text-sm text-ink-600 dark:text-ink-300">
        <li v-for="item in pkg.includes.slice(0, 3)" :key="item" class="flex gap-2"><span class="text-brand-600" aria-hidden="true">✓</span>{{ item }}</li>
      </ul>
      <div class="mt-auto flex items-end justify-between pt-5">
        <p>
          <span class="text-xs text-ink-500">from</span>
          <span class="block text-xl font-bold text-ink-900 dark:text-white">{{ formatCurrency(pkg.pricePerPerson) }}</span>
          <span class="text-xs text-ink-500">per person</span>
        </p>
        <button type="button" class="btn-secondary" @click="$emit('open')">View itinerary</button>
      </div>
    </div>
  </article>
</template>
