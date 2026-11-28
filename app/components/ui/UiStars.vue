<script setup lang="ts">
import { Star } from 'lucide-vue-next'

defineProps<{ count: number; max?: number }>()
</script>

<template>
  <span class="inline-flex items-center gap-0.5" :aria-label="`${count} star${count === 1 ? '' : 's'}`" role="img">
    <Star
      v-for="i in max ?? count"
      :key="i"
      class="size-3.5"
      :class="i <= count ? 'fill-amber-400 text-amber-400' : 'text-ink-300 dark:text-ink-600'"
      aria-hidden="true"
    />
  </span>
</template>
