<script setup lang="ts">
import type { Component } from 'vue'
import {
  BellRing,
  Bus,
  Car,
  Coffee,
  CookingPot,
  Dumbbell,
  PawPrint,
  Snowflake,
  Sparkles,
  Umbrella,
  Users,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wine,
} from 'lucide-vue-next'
import type { AmenityKey } from '~/types'

defineProps<{ amenity: AmenityKey }>()

const ICONS: Record<AmenityKey, Component> = {
  wifi: Wifi,
  pool: Waves,
  spa: Sparkles,
  gym: Dumbbell,
  restaurant: UtensilsCrossed,
  bar: Wine,
  parking: Car,
  'airport-shuttle': Bus,
  beach: Umbrella,
  'pet-friendly': PawPrint,
  'air-conditioning': Snowflake,
  breakfast: Coffee,
  'family-rooms': Users,
  'room-service': BellRing,
  kitchen: CookingPot,
}
</script>

<template>
  <component :is="ICONS[amenity]" aria-hidden="true" />
</template>
