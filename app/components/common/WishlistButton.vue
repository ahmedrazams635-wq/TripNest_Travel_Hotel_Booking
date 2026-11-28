<script setup lang="ts">
import { Heart } from 'lucide-vue-next'
import { useWishlistStore } from '~/stores/wishlist'

/** Heart toggle for hotels or destinations. Uses aria-pressed so state is announced. */
const props = withDefaults(defineProps<{ id: string; name: string; kind?: 'hotel' | 'destination'; variant?: 'overlay' | 'outline' }>(), {
  kind: 'hotel',
  variant: 'overlay',
})

const wishlist = useWishlistStore()
const saved = computed(() => (props.kind === 'hotel' ? wishlist.hasHotel(props.id) : wishlist.hasDestination(props.id)))

function toggle() {
  if (props.kind === 'hotel') wishlist.toggleHotel(props.id, props.name)
  else wishlist.toggleDestination(props.id, props.name)
}
</script>

<template>
  <button
    type="button"
    :aria-pressed="saved"
    :aria-label="saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`"
    class="group/heart inline-flex items-center justify-center gap-2 transition active:scale-90"
    :class="
      variant === 'overlay'
        ? 'size-10 rounded-full bg-white/90 text-ink-800 shadow-sm backdrop-blur hover:bg-white dark:bg-ink-900/80 dark:text-white'
        : 'btn-secondary'
    "
    @click.stop.prevent="toggle"
  >
    <Heart class="size-5 transition" :class="saved ? 'fill-accent-500 text-accent-500' : 'group-hover/heart:text-accent-500'" aria-hidden="true" />
    <span v-if="variant === 'outline'">{{ saved ? 'Saved' : 'Save' }}</span>
  </button>
</template>
