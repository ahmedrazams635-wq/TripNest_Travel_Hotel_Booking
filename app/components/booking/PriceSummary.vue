<script setup lang="ts">
import type { PriceBreakdown } from '~/types'
import { formatCurrency, pluralize } from '~/utils/format'
import { TAX_RATE } from '~/utils/pricing'

defineProps<{ price: PriceBreakdown }>()
</script>

<template>
  <dl class="space-y-2.5 text-sm">
    <div class="flex justify-between gap-4">
      <dt class="text-ink-600 dark:text-ink-300">
        {{ formatCurrency(price.nightlyRate) }} × {{ pluralize(price.nights, 'night') }}<template v-if="price.rooms > 1"> × {{ price.rooms }} rooms</template>
      </dt>
      <dd class="tabular-nums">{{ formatCurrency(price.subtotal, true) }}</dd>
    </div>
    <div v-if="price.discount > 0" class="flex justify-between gap-4 text-brand-700 dark:text-brand-300">
      <dt>{{ price.discountLabel }}</dt>
      <dd class="tabular-nums">−{{ formatCurrency(price.discount, true) }}</dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-ink-600 dark:text-ink-300">Taxes ({{ Math.round(TAX_RATE * 100) }}%)</dt>
      <dd class="tabular-nums">{{ formatCurrency(price.taxes, true) }}</dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-ink-600 dark:text-ink-300">Service fee</dt>
      <dd class="tabular-nums">{{ formatCurrency(price.serviceFee, true) }}</dd>
    </div>
    <div class="flex justify-between gap-4 border-t border-ink-200 pt-3 text-base font-bold text-ink-900 dark:border-ink-700 dark:text-white">
      <dt>Total</dt>
      <dd class="tabular-nums">{{ formatCurrency(price.total, true) }}</dd>
    </div>
  </dl>
</template>
