<script setup lang="ts">
import { Mountain } from 'lucide-vue-next'

/**
 * Image with fade-in and a branded fallback when the remote photo cannot load.
 * Size it from the parent via class (e.g. `class="aspect-[4/3]"`).
 */
/** `fill` absolutely positions the image over its (positioned) parent – used for hero backgrounds. */
const props = withDefaults(defineProps<{ src: string; alt: string; eager?: boolean; imgClass?: string; fill?: boolean }>(), {
  eager: false,
  imgClass: '',
  fill: false,
})

const img = ref<HTMLImageElement | null>(null)
const loaded = ref(false)
const failed = ref(false)

// SSR: the browser may finish loading before Vue hydrates and attaches @load.
onMounted(() => {
  if (img.value?.complete) {
    if (img.value.naturalWidth > 0) loaded.value = true
    else failed.value = true
  }
})

watch(
  () => props.src,
  () => {
    loaded.value = false
    failed.value = false
  },
)
</script>

<template>
  <div class="overflow-hidden bg-ink-100 dark:bg-ink-800" :class="fill ? 'absolute inset-0' : 'relative'">
    <img
      v-if="!failed"
      ref="img"
      :src="src"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
      class="h-full w-full object-cover transition-[opacity,transform] duration-700"
      :class="[loaded ? 'opacity-100' : 'opacity-0', imgClass]"
      @load="loaded = true"
      @error="failed = true"
    />
    <div
      v-else
      role="img"
      :aria-label="alt"
      class="absolute inset-0 flex items-center justify-center bg-linear-to-br from-brand-800 via-brand-600 to-accent-400 text-white/70"
    >
      <Mountain class="size-8" aria-hidden="true" />
    </div>
  </div>
</template>
