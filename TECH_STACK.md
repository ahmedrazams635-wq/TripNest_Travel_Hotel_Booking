# Tech Stack

| Area | Choice | Why |
| --- | --- | --- |
| Framework | **Nuxt 4** (Vue 3.5) | File-based routing, SSR for public pages (SEO), per-route rendering rules, auto-imports |
| Language | **TypeScript** (strict) | Typed domain model shared by data, services, stores and UI |
| Styling | **Tailwind CSS 4** via `@tailwindcss/postcss` | Design tokens in CSS `@theme`; PostCSS integration keeps it independent of the Vite version |
| State | **Pinia** (`@pinia/nuxt`) | Setup-style stores for search, wishlist, bookings, user, theme and toasts |
| Utilities | **VueUse** (`@vueuse/nuxt`) | Debounced refs, click-outside, key handling, scroll lock, clipboard, window scroll |
| Data fetching | Nuxt `useAsyncData` + custom API client | Loading/error/refresh states; the client switches between mock handlers and real HTTP (`fetch`) |
| Forms | **VeeValidate** + **Zod** (`@vee-validate/zod`) | Schema-based validation shared between forms and unit tests |
| Charts | **Chart.js** (tree-shaken bar chart) | Travel-spend chart on the dashboard |
| Icons | **lucide-vue-next** | Consistent, tree-shakable SVG icons |
| Testing | **Vitest** | Fast unit tests for the framework-free business logic |
| Fonts | Fraunces (display) + Inter (UI) | Editorial headlines with a clean interface face |
| Maps | OpenStreetMap embed | No API key required |

## Version targets

Declared in `package.json` with caret ranges: Nuxt ^4.6.4, Pinia ^3, @pinia/nuxt ^0.11.2, VueUse ^13.6, Tailwind ^4.1, VeeValidate ^4.15, Zod ^3.25, Chart.js ^4.5, Vitest ^3.2, TypeScript ^5.8.

## Deliberately not used

- **Axios** – Nuxt’s data utilities and the platform `fetch` cover all needs.
- **Date-picker libraries** – native `<input type="date">` is accessible, mobile-friendly and dependency-free.
- **UI component kits** – all components are hand-built to show design and accessibility skills.
