<script setup lang="ts">
import { Building2, Globe, MapPin } from 'lucide-vue-next'
import type { SearchSuggestion } from '~/types'
import { suggest } from '~/services/catalogService'

/**
 * WAI-ARIA combobox with live suggestions for destinations, countries and hotels.
 * Selecting a hotel suggestion navigates straight to that hotel.
 */
const props = withDefaults(defineProps<{ inputClass?: string; placeholder?: string; label?: string; hideLabel?: boolean }>(), {
  inputClass: '',
  placeholder: 'Where are you going?',
  label: 'Destination',
  hideLabel: false,
})
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ select: [suggestion: SearchSuggestion] }>()

const id = useId()
const root = ref<HTMLElement | null>(null)
const open = ref(false)
const active = ref(-1)
const query = refDebounced(model, 120)
const suggestions = computed(() => suggest(query.value))
const icons = { destination: MapPin, country: Globe, hotel: Building2 }

onClickOutside(root, () => (open.value = false))
watch(suggestions, () => (active.value = -1))

function choose(s: SearchSuggestion) {
  model.value = s.value
  open.value = false
  emit('select', s)
  if (s.to) navigateTo(s.to)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    open.value = true
    active.value = Math.min(suggestions.value.length - 1, active.value + 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    active.value = Math.max(0, active.value - 1)
  } else if (e.key === 'Enter' && open.value && active.value >= 0) {
    e.preventDefault()
    const s = suggestions.value[active.value]
    if (s) choose(s)
  } else if (e.key === 'Escape') {
    open.value = false
  }
}
</script>

<template>
  <div ref="root" class="relative">
    <label :for="`${id}-input`" :class="hideLabel ? 'sr-only' : 'label'">{{ props.label }}</label>
    <div class="relative">
      <MapPin class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-ink-400" aria-hidden="true" />
      <input
        :id="`${id}-input`"
        v-model="model"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        :aria-expanded="open && suggestions.length > 0"
        :aria-controls="`${id}-listbox`"
        :aria-activedescendant="active >= 0 ? `${id}-opt-${active}` : undefined"
        :placeholder="placeholder"
        class="input pl-10"
        :class="inputClass"
        @focus="open = true"
        @input="open = true"
        @keydown="onKeydown"
      />
    </div>
    <Transition enter-active-class="transition duration-150" enter-from-class="opacity-0 -translate-y-1" leave-active-class="transition duration-100" leave-to-class="opacity-0">
      <ul
        v-show="open && suggestions.length"
        :id="`${id}-listbox`"
        role="listbox"
        :aria-label="`${props.label} suggestions`"
        class="absolute top-full right-0 left-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-ink-200 bg-white p-1.5 shadow-lift dark:border-ink-700 dark:bg-ink-900"
      >
        <li
          v-for="(s, i) in suggestions"
          :id="`${id}-opt-${i}`"
          :key="`${s.kind}-${s.label}`"
          role="option"
          :aria-selected="i === active"
          class="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left"
          :class="i === active ? 'bg-brand-50 dark:bg-brand-950' : 'hover:bg-ink-50 dark:hover:bg-ink-800'"
          @mousedown.prevent="choose(s)"
          @mouseenter="active = i"
        >
          <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
            <component :is="icons[s.kind]" class="size-4" aria-hidden="true" />
          </span>
          <span class="min-w-0">
            <span class="block truncate text-sm font-medium text-ink-900 dark:text-white">{{ s.label }}</span>
            <span class="block truncate text-xs text-ink-500 dark:text-ink-400">{{ s.sublabel }}</span>
          </span>
        </li>
      </ul>
    </Transition>
  </div>
</template>
