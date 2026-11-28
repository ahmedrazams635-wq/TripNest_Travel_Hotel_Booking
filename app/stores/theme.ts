import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ThemeMode } from '~/types'

export const THEME_STORAGE_KEY = 'tripnest-theme'

/**
 * Light / dark / system theme. The inline script in nuxt.config applies the saved
 * theme before first paint; this store keeps it in sync afterwards.
 */
export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>('auto')
  const isDark = ref(false)
  let media: MediaQueryList | null = null

  function apply() {
    if (!import.meta.client) return
    isDark.value = mode.value === 'dark' || (mode.value === 'auto' && !!media?.matches)
    document.documentElement.classList.toggle('dark', isDark.value)
  }

  function init() {
    if (!import.meta.client) return
    media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', apply)
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null
      if (saved === 'light' || saved === 'dark' || saved === 'auto') mode.value = saved
    } catch {
      /* storage unavailable (private mode) – fall back to system */
    }
    apply()
  }

  function setMode(next: ThemeMode) {
    mode.value = next
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
    apply()
  }

  function toggle() {
    setMode(isDark.value ? 'light' : 'dark')
  }

  return { mode, isDark, init, setMode, toggle }
})
