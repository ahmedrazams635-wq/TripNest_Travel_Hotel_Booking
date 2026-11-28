<script setup lang="ts">
const route = useRoute()
/** Pages with a full-bleed hero opt in via definePageMeta({ heroHeader: true }). */
const heroHeader = computed(() => route.meta.heroHeader === true)
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a href="#main" class="sr-only z-50 rounded-lg bg-brand-700 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
    <AppHeader :transparent="heroHeader" />
    <main id="main" class="flex-1" :class="heroHeader ? '' : 'pt-16 lg:pt-18'">
      <slot />
    </main>
    <AppFooter />
    <UiToaster />
  </div>
</template>
