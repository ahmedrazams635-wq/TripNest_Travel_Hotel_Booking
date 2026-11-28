<script setup lang="ts">
import { ratingLabel } from '~/utils/format'

/** Guest score badge, e.g. “9.4 Superb · 1,203 reviews”. */
const props = withDefaults(defineProps<{ score: number; reviews?: number; size?: 'sm' | 'md' }>(), { size: 'md' })
const label = computed(() => ratingLabel(props.score))
</script>

<template>
  <div class="flex items-center gap-2">
    <span
      class="inline-flex items-center justify-center rounded-lg rounded-bl-none bg-brand-700 font-semibold text-white dark:bg-brand-500 dark:text-ink-950"
      :class="size === 'sm' ? 'h-6 min-w-8 px-1.5 text-xs' : 'h-8 min-w-10 px-2 text-sm'"
      :aria-label="`Guest rating ${score.toFixed(1)} out of 10`"
    >
      {{ score.toFixed(1) }}
    </span>
    <span class="leading-tight" :class="size === 'sm' ? 'text-xs' : 'text-sm'">
      <span class="font-semibold text-ink-900 dark:text-white">{{ label }}</span>
      <span v-if="reviews != null" class="block text-ink-500 dark:text-ink-400">{{ reviews.toLocaleString('en-US') }} reviews</span>
    </span>
  </div>
</template>
