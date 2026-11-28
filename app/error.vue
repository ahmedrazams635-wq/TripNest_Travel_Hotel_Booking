<script setup lang="ts">
import type { NuxtError } from '#app'
import { Compass } from 'lucide-vue-next'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useHead({ title: notFound.value ? 'Page not found' : 'Something went wrong' })

const goHome = () => clearError({ redirect: '/' })
const goHotels = () => clearError({ redirect: '/hotels' })
</script>

<template>
  <NuxtLayout>
    <section class="container-page flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <div class="flex size-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
        <Compass class="size-8" aria-hidden="true" />
      </div>
      <p class="mt-6 font-display text-7xl font-semibold text-ink-200 dark:text-ink-800">{{ error.statusCode }}</p>
      <h1 class="mt-2 text-3xl font-semibold sm:text-4xl">{{ notFound ? 'This page took a wrong turn' : 'Something went wrong' }}</h1>
      <p class="mt-3 max-w-md text-ink-500">
        {{ notFound ? 'The page you’re looking for doesn’t exist or has moved.' : 'An unexpected error occurred. Please try again in a moment.' }}
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" class="btn-primary" @click="goHome">Back to home</button>
        <button type="button" class="btn-secondary" @click="goHotels">Browse hotels</button>
      </div>
    </section>
  </NuxtLayout>
</template>
