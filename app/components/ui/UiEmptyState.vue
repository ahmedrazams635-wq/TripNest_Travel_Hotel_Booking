<script setup lang="ts">
import type { Component } from 'vue'
import { Compass } from 'lucide-vue-next'

withDefaults(defineProps<{ title: string; description?: string; icon?: Component }>(), { icon: () => Compass })
</script>

<template>
  <div class="card flex flex-col items-center px-6 py-14 text-center">
    <div class="mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
      <component :is="icon" class="size-7" aria-hidden="true" />
    </div>
    <h3 class="text-xl font-semibold">{{ title }}</h3>
    <p v-if="description" class="mt-2 max-w-md text-sm text-ink-500 dark:text-ink-400">{{ description }}</p>
    <div v-if="$slots.default" class="mt-6 flex flex-wrap justify-center gap-3">
      <slot />
    </div>
  </div>
</template>
