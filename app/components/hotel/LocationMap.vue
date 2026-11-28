<script setup lang="ts">
import { ExternalLink } from 'lucide-vue-next'

/** Key-less OpenStreetMap embed centred on the given coordinates. */
const props = withDefaults(defineProps<{ lat: number; lng: number; label: string; zoom?: number }>(), { zoom: 0.02 })

const src = computed(() => {
  const d = props.zoom
  const bbox = [props.lng - d, props.lat - d * 0.6, props.lng + d, props.lat + d * 0.6].map((n) => n.toFixed(5)).join(',')
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${props.lat},${props.lng}`
})
const fullUrl = computed(() => `https://www.openstreetmap.org/?mlat=${props.lat}&mlon=${props.lng}#map=15/${props.lat}/${props.lng}`)
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-ink-200 dark:border-ink-800">
    <iframe :src="src" :title="`Map showing ${label}`" class="h-72 w-full dark:brightness-90 dark:invert-[0.9] dark:hue-rotate-180" loading="lazy" referrerpolicy="no-referrer" />
    <a :href="fullUrl" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between bg-white px-4 py-3 text-sm font-medium text-brand-700 hover:bg-ink-50 dark:bg-ink-900 dark:text-brand-300 dark:hover:bg-ink-800">
      Open larger map
      <ExternalLink class="size-4" aria-hidden="true" />
    </a>
  </div>
</template>
