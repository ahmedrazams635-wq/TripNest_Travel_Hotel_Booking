<script setup lang="ts">
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-vue-next'

/** Mosaic gallery with a keyboard-navigable lightbox. */
const props = defineProps<{ images: string[]; name: string }>()
const open = ref(false)
const index = ref(0)

function show(i: number) {
  index.value = i
  open.value = true
}
function move(delta: number) {
  index.value = (index.value + delta + props.images.length) % props.images.length
}

onKeyStroke('ArrowRight', () => open.value && move(1))
onKeyStroke('ArrowLeft', () => open.value && move(-1))
</script>

<template>
  <div class="relative">
    <div class="grid h-[320px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl sm:h-[440px]">
      <button
        v-for="(img, i) in images.slice(0, 5)"
        :key="img"
        type="button"
        class="group relative overflow-hidden focus-visible:z-10"
        :class="i === 0 ? 'col-span-4 row-span-2 sm:col-span-2' : 'hidden sm:block'"
        :aria-label="`Open photo ${i + 1} of ${images.length}`"
        @click="show(i)"
      >
        <UiImage :src="img" :alt="`${name} – photo ${i + 1}`" class="h-full" :eager="i === 0" img-class="group-hover:scale-105" />
      </button>
    </div>
    <button type="button" class="btn-secondary absolute right-4 bottom-4 shadow-card" @click="show(0)">
      <LayoutGrid class="size-4" aria-hidden="true" />
      All {{ images.length }} photos
    </button>

    <UiModal v-model="open" :title="`${name} · ${index + 1} / ${images.length}`" size="full" dark>
      <div class="relative bg-ink-950">
        <UiImage :key="images[index]" :src="images[index] ?? ''" :alt="`${name} – photo ${index + 1}`" class="aspect-[3/2] max-h-[70vh] w-full" img-class="object-contain" />
        <button type="button" class="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-900 shadow-lift hover:bg-white" aria-label="Previous photo" @click="move(-1)">
          <ChevronLeft class="size-5" aria-hidden="true" />
        </button>
        <button type="button" class="absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-900 shadow-lift hover:bg-white" aria-label="Next photo" @click="move(1)">
          <ChevronRight class="size-5" aria-hidden="true" />
        </button>
      </div>
      <div class="flex gap-2 overflow-x-auto p-3">
        <button
          v-for="(img, i) in images"
          :key="img"
          type="button"
          class="shrink-0 overflow-hidden rounded-lg ring-2 transition"
          :class="i === index ? 'ring-brand-400' : 'opacity-60 ring-transparent hover:opacity-100'"
          :aria-label="`Show photo ${i + 1}`"
          :aria-current="i === index ? 'true' : undefined"
          @click="index = i"
        >
          <UiImage :src="img" alt="" class="h-14 w-20" />
        </button>
      </div>
    </UiModal>
  </div>
</template>
