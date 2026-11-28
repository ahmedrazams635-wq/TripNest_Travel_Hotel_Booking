<script setup lang="ts">
import { BedDouble, Check, Maximize, Users } from 'lucide-vue-next'
import type { Room } from '~/types'
import { formatCurrency } from '~/utils/format'

const props = defineProps<{ room: Room; selected: boolean; left: number; discountPercent?: number }>()
defineEmits<{ select: [] }>()

const nightly = computed(() => Math.round(props.room.pricePerNight * (1 - (props.discountPercent ?? 0) / 100)))
</script>

<template>
  <article
    class="card flex flex-col overflow-hidden transition sm:flex-row"
    :class="selected ? 'ring-2 ring-brand-600 dark:ring-brand-400' : ''"
  >
    <UiImage :src="room.image" :alt="room.name" class="aspect-[16/10] sm:aspect-auto sm:w-56 sm:shrink-0" />
    <div class="flex flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-start">
      <div class="flex-1">
        <h3 class="font-sans text-lg font-semibold">{{ room.name }}</h3>
        <ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-600 dark:text-ink-300">
          <li class="flex items-center gap-1.5"><Users class="size-4 text-ink-400" aria-hidden="true" />Sleeps {{ room.maxGuests }}</li>
          <li class="flex items-center gap-1.5"><BedDouble class="size-4 text-ink-400" aria-hidden="true" />{{ room.beds }}</li>
          <li class="flex items-center gap-1.5"><Maximize class="size-4 text-ink-400" aria-hidden="true" />{{ room.sizeSqm }} m²</li>
        </ul>
        <ul class="mt-3 space-y-1 text-sm">
          <li v-for="perk in room.perks" :key="perk" class="flex items-center gap-2 text-ink-600 dark:text-ink-300">
            <Check class="size-4 text-brand-600" aria-hidden="true" />{{ perk }}
          </li>
          <li class="flex items-center gap-2" :class="room.refundable ? 'text-brand-700 dark:text-brand-300' : 'text-ink-500'">
            <Check v-if="room.refundable" class="size-4" aria-hidden="true" />
            {{ room.refundable ? 'Free cancellation up to 48h before arrival' : 'Non-refundable rate' }}
          </li>
        </ul>
      </div>
      <div class="flex shrink-0 flex-row items-end justify-between gap-3 sm:flex-col sm:items-end">
        <div class="sm:text-right">
          <p v-if="discountPercent" class="text-xs text-ink-400 line-through">{{ formatCurrency(room.pricePerNight) }}</p>
          <p class="text-2xl font-bold text-ink-900 dark:text-white">{{ formatCurrency(nightly) }}</p>
          <p class="text-xs text-ink-500">per night, before taxes</p>
          <p v-if="left === 0" class="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">Sold out for your dates</p>
          <p v-else-if="left <= 2" class="mt-1 text-xs font-semibold text-accent-600">Only {{ left }} left!</p>
        </div>
        <button
          type="button"
          :class="selected ? 'btn-primary' : 'btn-secondary'"
          :disabled="left === 0"
          :aria-pressed="selected"
          @click="$emit('select')"
        >
          <Check v-if="selected" class="size-4" aria-hidden="true" />
          {{ selected ? 'Selected' : left === 0 ? 'Unavailable' : 'Select room' }}
        </button>
      </div>
    </div>
  </article>
</template>
