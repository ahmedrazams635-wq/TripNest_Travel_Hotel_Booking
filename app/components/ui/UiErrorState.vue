<script setup lang="ts">
import { RotateCcw, TriangleAlert } from 'lucide-vue-next'

withDefaults(defineProps<{ title?: string; message?: string; retrying?: boolean }>(), {
  title: 'Something went wrong',
  message: 'We couldn’t load this content. Check your connection and try again.',
})
defineEmits<{ retry: [] }>()
</script>

<template>
  <div role="alert" class="card flex flex-col items-center border-red-200 px-6 py-12 text-center dark:border-red-900/60">
    <div class="mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300">
      <TriangleAlert class="size-7" aria-hidden="true" />
    </div>
    <h3 class="text-xl font-semibold">{{ title }}</h3>
    <p class="mt-2 max-w-md text-sm text-ink-500 dark:text-ink-400">{{ message }}</p>
    <button type="button" class="btn-secondary mt-6" :disabled="retrying" @click="$emit('retry')">
      <RotateCcw class="size-4" :class="{ 'animate-spin': retrying }" aria-hidden="true" />
      Try again
    </button>
  </div>
</template>
