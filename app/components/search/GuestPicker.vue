<script setup lang="ts">
import { ChevronDown, Users } from 'lucide-vue-next'
import { guestsLabel, pluralize } from '~/utils/format'

withDefaults(defineProps<{ showRooms?: boolean; maxRooms?: number }>(), { showRooms: true, maxRooms: 8 })
const adults = defineModel<number>('adults', { required: true })
const children = defineModel<number>('children', { required: true })
const rooms = defineModel<number>('rooms', { default: 1 })

const id = useId()
const root = ref<HTMLElement | null>(null)
const open = ref(false)
onClickOutside(root, () => (open.value = false))
onKeyStroke('Escape', () => (open.value = false))
</script>

<template>
  <div ref="root" class="relative">
    <span :id="`${id}-label`" class="label">Guests</span>
    <button
      type="button"
      class="input flex items-center gap-2 text-left"
      :aria-expanded="open"
      :aria-controls="`${id}-panel`"
      :aria-labelledby="`${id}-label ${id}-value`"
      @click="open = !open"
    >
      <Users class="size-4.5 shrink-0 text-ink-400" aria-hidden="true" />
      <span :id="`${id}-value`" class="flex-1 truncate">{{ guestsLabel(adults, children) }}<template v-if="showRooms"> · {{ pluralize(rooms, 'room') }}</template></span>
      <ChevronDown class="size-4 text-ink-400 transition" :class="{ 'rotate-180': open }" aria-hidden="true" />
    </button>
    <div
      v-if="open"
      :id="`${id}-panel`"
      class="absolute top-full right-0 z-30 mt-2 w-72 rounded-2xl border border-ink-200 bg-white p-4 shadow-lift dark:border-ink-700 dark:bg-ink-900"
    >
      <UiCounter v-model="adults" label="Adults" hint="Ages 13+" :min="1" :max="16" />
      <UiCounter v-model="children" label="Children" hint="Ages 0–12" :min="0" :max="8" />
      <UiCounter v-if="showRooms" v-model="rooms" label="Rooms" :min="1" :max="maxRooms" />
      <button type="button" class="btn-primary mt-3 w-full" @click="open = false">Done</button>
    </div>
  </div>
</template>
