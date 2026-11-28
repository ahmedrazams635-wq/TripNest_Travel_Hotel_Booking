import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Toast } from '~/types'

const DISMISS_AFTER_MS = 4500

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<Toast[]>([])
  let nextId = 1

  function remove(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function push(type: Toast['type'], title: string, message?: string) {
    const id = nextId++
    toasts.value = [...toasts.value.slice(-3), { id, type, title, message }]
    if (import.meta.client) setTimeout(() => remove(id), DISMISS_AFTER_MS)
    return id
  }

  return {
    toasts,
    remove,
    success: (title: string, message?: string) => push('success', title, message),
    error: (title: string, message?: string) => push('error', title, message),
    info: (title: string, message?: string) => push('info', title, message),
  }
})
