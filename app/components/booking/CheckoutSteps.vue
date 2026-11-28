<script setup lang="ts">
import { Check } from 'lucide-vue-next'

defineProps<{ current: number; steps: string[] }>()
defineEmits<{ go: [step: number] }>()
</script>

<template>
  <ol class="flex items-center gap-2 sm:gap-4" aria-label="Checkout progress">
    <li v-for="(label, i) in steps" :key="label" class="flex flex-1 items-center gap-2 sm:gap-3">
      <button
        type="button"
        class="flex items-center gap-2 text-left disabled:cursor-default"
        :disabled="i + 1 >= current"
        :aria-current="i + 1 === current ? 'step' : undefined"
        @click="$emit('go', i + 1)"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition"
          :class="
            i + 1 < current
              ? 'bg-brand-700 text-white dark:bg-brand-500 dark:text-ink-950'
              : i + 1 === current
                ? 'bg-ink-900 text-white ring-4 ring-ink-900/10 dark:bg-white dark:text-ink-900'
                : 'bg-ink-100 text-ink-500 dark:bg-ink-800'
          "
        >
          <Check v-if="i + 1 < current" class="size-4" aria-hidden="true" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span class="hidden text-sm font-medium sm:block" :class="i + 1 === current ? 'text-ink-900 dark:text-white' : 'text-ink-500'">{{ label }}</span>
      </button>
      <span v-if="i < steps.length - 1" class="h-px flex-1 bg-ink-200 dark:bg-ink-700" aria-hidden="true" />
    </li>
  </ol>
</template>
