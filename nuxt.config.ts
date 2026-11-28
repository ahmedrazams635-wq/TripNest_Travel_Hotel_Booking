// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },

  modules: ['@pinia/nuxt', '@vueuse/nuxt'],

  css: ['~/assets/css/main.css'],

  // Components are registered by file name (e.g. HotelCard) regardless of sub-folder.
  components: [{ path: '~/components', pathPrefix: false }],

  // Tailwind CSS v4 is wired through PostCSS so it stays independent of the Vite major version.
  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
    },
  },

  runtimeConfig: {
    public: {
      apiBaseUrl: '', // NUXT_PUBLIC_API_BASE_URL
      useMockApi: true, // NUXT_PUBLIC_USE_MOCK_API
      mockLatencyMs: 450, // NUXT_PUBLIC_MOCK_LATENCY_MS
      mockFailRate: 0, // NUXT_PUBLIC_MOCK_FAIL_RATE (0–1) – use to demo error states
    },
  },

  // Account and checkout pages read browser-stored state, so they render on the client only.
  routeRules: {
    '/dashboard/**': { ssr: false },
    '/booking/**': { ssr: false },
  },

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'en' },
      titleTemplate: '%s · TripNest',
      title: 'Find your next stay',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'TripNest – discover destinations, compare hand-picked hotels and plan your next trip.',
        },
        { name: 'theme-color', content: '#0f766e' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap',
        },
        { rel: 'preconnect', href: 'https://images.unsplash.com' },
      ],
      script: [
        {
          // Apply the saved theme before first paint to avoid a light/dark flash.
          innerHTML:
            "(function(){try{var t=localStorage.getItem('tripnest-theme')||'auto';var d=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d)}catch(e){}})()",
          tagPosition: 'head',
        },
      ],
    },
  },

  typescript: {
    strict: true,
  },
})
