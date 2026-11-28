<script setup lang="ts">
import { ArrowRight, Copy, Tag } from 'lucide-vue-next'
import type { Offer } from '~/types'
import { useToastStore } from '~/stores/toast'
import { formatDate } from '~/utils/format'

const props = defineProps<{ offer: Offer }>()
const toast = useToastStore()
const { copy, isSupported } = useClipboard()

async function copyCode() {
  if (isSupported.value) await copy(props.offer.code)
  toast.success(`Code ${props.offer.code} copied`, 'Paste it at checkout to apply the discount.')
}
</script>

<template>
  <article class="group relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-3xl p-6 text-white shadow-card">
    <UiImage :src="offer.image" :alt="''" fill class="-z-10" img-class="group-hover:scale-105" />
    <div class="absolute inset-0 -z-10 bg-linear-to-t from-ink-950/90 via-ink-950/45 to-ink-950/10" aria-hidden="true" />
    <span class="mb-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold">
      <Tag class="size-3.5" aria-hidden="true" />Up to {{ offer.discountPercent }}% off
    </span>
    <h3 class="mt-10 text-2xl font-semibold text-white">{{ offer.title }}</h3>
    <p class="mt-2 text-sm text-white/85">{{ offer.description }}</p>
    <p class="mt-1 text-xs text-white/60">Valid until {{ formatDate(offer.validUntil) }}</p>
    <div class="mt-5 flex flex-wrap items-center gap-3">
      <NuxtLink :to="{ path: '/hotels', query: offer.query }" class="btn bg-white text-ink-900 hover:bg-ink-100">
        Browse deals <ArrowRight class="size-4" aria-hidden="true" />
      </NuxtLink>
      <button v-if="offer.code !== 'AUTO'" type="button" class="btn border border-white/40 text-white hover:bg-white/10" :aria-label="`Copy promo code ${offer.code}`" @click="copyCode">
        <Copy class="size-4" aria-hidden="true" />{{ offer.code }}
      </button>
      <span v-else class="text-xs font-medium text-white/80">Applied automatically</span>
    </div>
  </article>
</template>
