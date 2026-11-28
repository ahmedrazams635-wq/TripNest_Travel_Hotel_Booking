<script setup lang="ts">
import { X } from 'lucide-vue-next'

/**
 * Accessible dialog: focus moves into the panel, Esc / backdrop close it,
 * Tab is kept inside, focus returns to the trigger and page scroll is locked.
 */
const props = withDefaults(defineProps<{ title: string; size?: 'md' | 'lg' | 'xl' | 'full'; dark?: boolean }>(), {
  size: 'md',
  dark: false,
})
const open = defineModel<boolean>({ required: true })

const panel = ref<HTMLElement | null>(null)
const titleId = useId()
let previouslyFocused: HTMLElement | null = null
const scrollLock = useScrollLock(import.meta.client ? document.body : null)

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

function close() {
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.stopPropagation()
    close()
    return
  }
  if (event.key !== 'Tab' || !panel.value) return
  const items = [...panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)]
  if (!items.length) return
  const first = items[0]!
  const last = items[items.length - 1]!
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(open, async (isOpen) => {
  scrollLock.value = isOpen
  if (isOpen) {
    previouslyFocused = document.activeElement as HTMLElement | null
    await nextTick()
    panel.value?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
  } else {
    previouslyFocused?.focus()
  }
})

onBeforeUnmount(() => {
  scrollLock.value = false
})

const widths = { md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-6xl' }
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        @click.self="close"
        @keydown="onKeydown"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          class="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl shadow-lift sm:rounded-3xl"
          :class="[widths[props.size], dark ? 'bg-ink-950 text-white' : 'bg-white dark:bg-ink-900']"
        >
          <header class="flex items-center justify-between gap-4 border-b px-5 py-4" :class="dark ? 'border-white/10' : 'border-ink-100 dark:border-ink-800'">
            <h2 :id="titleId" class="font-sans text-base font-semibold" :class="dark ? 'text-white' : ''">{{ title }}</h2>
            <button type="button" class="btn-ghost -mr-2 p-2" :class="dark ? 'text-white hover:bg-white/10' : ''" aria-label="Close dialog" @click="close">
              <X class="size-5" aria-hidden="true" />
            </button>
          </header>
          <div class="overflow-y-auto">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="border-t border-ink-100 px-5 py-4 dark:border-ink-800">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
