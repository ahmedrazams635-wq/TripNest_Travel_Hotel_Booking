<script setup lang="ts">
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-vue-next'
import { useToastStore } from '~/stores/toast'

const toast = useToastStore()
const icons = { success: CircleCheck, error: TriangleAlert, info: Info }
const tones = {
  success: 'text-brand-600 dark:text-brand-300',
  error: 'text-red-600 dark:text-red-400',
  info: 'text-sky-600 dark:text-sky-400',
}
</script>

<template>
  <!-- Polite live region so screen readers announce notifications without stealing focus. -->
  <div aria-live="polite" aria-atomic="false" class="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end">
    <TransitionGroup
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-y-3 opacity-0"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-for="t in toast.toasts"
        :key="t.id"
        :role="t.type === 'error' ? 'alert' : 'status'"
        class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-ink-200 bg-white p-4 shadow-lift dark:border-ink-700 dark:bg-ink-900"
      >
        <component :is="icons[t.type]" class="mt-0.5 size-5 shrink-0" :class="tones[t.type]" aria-hidden="true" />
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-ink-900 dark:text-white">{{ t.title }}</p>
          <p v-if="t.message" class="mt-0.5 truncate text-sm text-ink-500 dark:text-ink-400">{{ t.message }}</p>
        </div>
        <button type="button" class="-m-1 rounded-lg p-1 text-ink-400 hover:text-ink-700 dark:hover:text-ink-200" aria-label="Dismiss notification" @click="toast.remove(t.id)">
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
