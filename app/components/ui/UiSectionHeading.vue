<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

defineProps<{ eyebrow?: string; title: string; subtitle?: string; linkTo?: string; linkLabel?: string }>()
</script>

<template>
  <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div class="max-w-2xl">
      <p v-if="eyebrow" class="eyebrow mb-2">{{ eyebrow }}</p>
      <h2 class="text-3xl font-semibold sm:text-4xl">{{ title }}</h2>
      <p v-if="subtitle" class="mt-3 text-ink-500 dark:text-ink-400">{{ subtitle }}</p>
    </div>
    <NuxtLink v-if="linkTo" :to="linkTo" class="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300">
      {{ linkLabel ?? 'View all' }}
      <ArrowRight class="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
    </NuxtLink>
  </div>
</template>
