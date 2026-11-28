<script setup lang="ts">
/** Lightweight content pages linked from the footer and checkout. */
const PAGES: Record<string, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  about: {
    title: 'About TripNest',
    intro: 'TripNest is a portfolio project that reimagines hotel booking as something calm, transparent and genuinely enjoyable.',
    sections: [
      { heading: 'What we believe', body: 'The price you see should be the price you pay. Every quote on TripNest shows taxes and fees before you book, and discounts never stack in confusing ways.' },
      { heading: 'Hand-picked stays', body: 'Each property is selected for character, comfort and guest scores. Fewer, better options make decisions easier.' },
      { heading: 'About this project', body: 'Built with Nuxt 4, Vue 3, TypeScript, Tailwind CSS and Pinia. All data is mock data served through a swappable API layer – no real bookings or payments are made.' },
    ],
  },
  help: {
    title: 'Help centre',
    intro: 'Answers to the questions travellers ask most.',
    sections: [
      { heading: 'How do I change my dates?', body: 'Open the hotel or checkout page and pick new dates – prices and availability update instantly.' },
      { heading: 'How do I cancel?', body: 'Go to Dashboard → Bookings, choose an upcoming trip and select Cancel. In this demo, cancellations are free.' },
      { heading: 'Where is my wishlist saved?', body: 'Saved hotels, destinations, bookings and profile settings are stored in your browser on this device.' },
      { heading: 'Which promo codes work?', body: 'Try SUMMER25 (resorts & villas), CITY15 (boutique, apartments & hostels) or WELCOME10 (any stay). Stays of 7+ nights get 10% off automatically.' },
    ],
  },
  terms: {
    title: 'Booking terms',
    intro: 'Simplified demo terms for the TripNest portfolio checkout.',
    sections: [
      { heading: 'Demo bookings', body: 'TripNest is a demonstration. No reservation is made with any property and no payment is taken.' },
      { heading: 'Cancellation', body: 'Rates marked “Free cancellation” can be cancelled up to 48 hours before arrival. Non-refundable rates are shown clearly before booking.' },
      { heading: 'Pricing', body: 'Totals include a 12% tax estimate and a service fee of $5 per room per night (capped at $60). Only the single best discount is applied.' },
    ],
  },
  privacy: {
    title: 'Privacy',
    intro: 'Your data stays on your device.',
    sections: [
      { heading: 'What we store', body: 'Your demo profile, bookings, wishlist and theme preference are kept in your browser’s local storage. Nothing is sent to a server.' },
      { heading: 'Payment details', body: 'Card details entered at checkout are validated in the browser and discarded. Only the last four digits are kept to label the demo booking.' },
      { heading: 'Clearing your data', body: 'Use Dashboard → Settings → Reset demo data, or clear site data in your browser.' },
    ],
  },
}

const route = useRoute()
const page = computed(() => PAGES[route.params.topic as string])
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
useSeoMeta({ title: () => page.value?.title ?? 'Info' })
</script>

<template>
  <article v-if="page" class="container-page max-w-3xl py-14">
    <p class="eyebrow">TripNest</p>
    <h1 class="mt-2 text-4xl font-semibold">{{ page.title }}</h1>
    <p class="mt-4 text-lg text-ink-600 dark:text-ink-300">{{ page.intro }}</p>
    <section v-for="s in page.sections" :key="s.heading" class="mt-10">
      <h2 class="text-2xl font-semibold">{{ s.heading }}</h2>
      <p class="mt-3 leading-relaxed text-ink-600 dark:text-ink-300">{{ s.body }}</p>
    </section>
    <div class="mt-12 flex flex-wrap gap-3">
      <NuxtLink to="/hotels" class="btn-primary">Browse hotels</NuxtLink>
      <NuxtLink to="/" class="btn-secondary">Back to home</NuxtLink>
    </div>
  </article>
</template>
