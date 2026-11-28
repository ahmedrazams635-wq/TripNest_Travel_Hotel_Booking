<script setup lang="ts">
import { ArrowRight, Check } from 'lucide-vue-next'
import type { TravelPackage } from '~/types'
import { DESTINATIONS } from '~/data/destinations'
import { formatCurrency } from '~/utils/format'

const props = defineProps<{ pkg: TravelPackage | null }>()
const open = defineModel<boolean>({ required: true })
const destination = computed(() => DESTINATIONS.find((d) => d.id === props.pkg?.destinationId))
</script>

<template>
  <UiModal v-model="open" :title="pkg?.title ?? 'Package'" size="lg">
    <div v-if="pkg">
      <UiImage :src="pkg.image" :alt="pkg.title" class="aspect-[21/9]" />
      <div class="grid gap-8 p-6 sm:grid-cols-2">
        <div>
          <h3 class="font-sans text-sm font-semibold tracking-wide text-ink-500 uppercase">What’s included</h3>
          <ul class="mt-3 space-y-2 text-sm">
            <li v-for="item in pkg.includes" :key="item" class="flex gap-2"><Check class="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />{{ item }}</li>
          </ul>
          <p class="mt-6 text-sm text-ink-500">From</p>
          <p class="text-3xl font-bold text-ink-900 dark:text-white">{{ formatCurrency(pkg.pricePerPerson) }}<span class="text-sm font-normal text-ink-500"> / person</span></p>
        </div>
        <div>
          <h3 class="font-sans text-sm font-semibold tracking-wide text-ink-500 uppercase">Itinerary</h3>
          <ol class="relative mt-3 space-y-4 border-l border-ink-200 pl-5 dark:border-ink-700">
            <li v-for="step in pkg.itinerary" :key="step.day" class="relative">
              <span class="absolute top-1 -left-[25px] size-2.5 rounded-full bg-brand-600 ring-4 ring-white dark:ring-ink-900" aria-hidden="true" />
              <p class="text-xs font-semibold text-brand-700 dark:text-brand-300">{{ step.day }}</p>
              <p class="text-sm text-ink-800 dark:text-ink-100">{{ step.title }}</p>
            </li>
          </ol>
        </div>
      </div>
    </div>
    <template #footer>
      <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <NuxtLink v-if="destination" :to="`/destinations/${destination.slug}`" class="btn-secondary" @click="open = false">About {{ destination.name }}</NuxtLink>
        <NuxtLink v-if="pkg" :to="{ path: '/hotels', query: { destination: pkg.destinationName } }" class="btn-primary" @click="open = false">
          Choose your hotel
          <ArrowRight class="size-4" aria-hidden="true" />
        </NuxtLink>
      </div>
    </template>
  </UiModal>
</template>
