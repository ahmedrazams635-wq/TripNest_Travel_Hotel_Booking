<script setup lang="ts">
import { Minus, Plus } from 'lucide-vue-next'

const props = withDefaults(defineProps<{ label: string; hint?: string; min?: number; max?: number }>(), { min: 0, max: 10 })
const value = defineModel<number>({ required: true })

function step(delta: number) {
  value.value = Math.min(props.max, Math.max(props.min, value.value + delta))
}
</script>

<template>
  <div class="flex items-center justify-between gap-4 py-2">
    <div>
      <p class="text-sm font-medium text-ink-900 dark:text-white">{{ label }}</p>
      <p v-if="hint" class="text-xs text-ink-500 dark:text-ink-400">{{ hint }}</p>
    </div>
    <div class="flex items-center gap-3" role="group" :aria-label="label">
      <button type="button" class="flex size-8 items-center justify-center rounded-full border border-ink-200 text-ink-700 transition hover:border-brand-500 hover:text-brand-700 disabled:opacity-40 dark:border-ink-700 dark:text-ink-200" :disabled="value <= min" :aria-label="`Decrease ${label.toLowerCase()}`" @click="step(-1)">
        <Minus class="size-4" aria-hidden="true" />
      </button>
      <output class="w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">{{ value }}</output>
      <button type="button" class="flex size-8 items-center justify-center rounded-full border border-ink-200 text-ink-700 transition hover:border-brand-500 hover:text-brand-700 disabled:opacity-40 dark:border-ink-700 dark:text-ink-200" :disabled="value >= max" :aria-label="`Increase ${label.toLowerCase()}`" @click="step(1)">
        <Plus class="size-4" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
