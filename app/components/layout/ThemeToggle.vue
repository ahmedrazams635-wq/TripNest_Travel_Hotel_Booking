<script setup lang="ts">
import { Moon, Sun } from 'lucide-vue-next'
import { useThemeStore } from '~/stores/theme'

const theme = useThemeStore()
</script>

<template>
  <button
    type="button"
    class="btn-ghost p-2.5"
    :aria-label="theme.isDark ? 'Switch to light theme' : 'Switch to dark theme'"
    :title="theme.isDark ? 'Light theme' : 'Dark theme'"
    @click="theme.toggle()"
  >
    <Sun v-if="theme.isDark" class="size-5" aria-hidden="true" />
    <Moon v-else class="size-5" aria-hidden="true" />
  </button>
</template>
