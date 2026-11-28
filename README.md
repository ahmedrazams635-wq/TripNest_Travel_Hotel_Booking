# TripNest – Travel & Hotel Booking Platform

**Project 03** of my Frontend Development Portfolio.

TripNest is a premium travel and hotel booking frontend. Travellers can discover destinations, search and filter hand-picked hotels, compare rooms, save a wishlist, book through a realistic (simulated) checkout and manage their trips in a personal dashboard.

> Demo project: all data is mock data served through a swappable API layer. No real reservations are made and no payment is processed.

## Tech stack

Nuxt 4 · Vue 3 (Composition API, `<script setup>`) · TypeScript (strict) · Tailwind CSS 4 · Pinia · VueUse · VeeValidate + Zod · Chart.js · Lucide icons · Vitest

See [TECH_STACK.md](./TECH_STACK.md), [FEATURES.md](./FEATURES.md) and [ARCHITECTURE.md](./ARCHITECTURE.md).

## Requirements

- **Node.js 20.19+ or 22.12+** (LTS recommended). Check with `node -v`.
- npm 10+ (bundled with Node)

## Getting started

```bash
cd Frontend_Development_Portfolio/03_TripNest_Travel_Hotel_Booking

# 1. Install dependencies (also runs `nuxt prepare` to generate types)
npm install

# 2. (Optional) copy environment defaults
copy .env.example .env        # Windows (cmd / PowerShell)
# cp .env.example .env        # macOS / Linux

# 3. Start the dev server
npm run dev
```

Open <http://localhost:3000>.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload on port 3000 |
| `npm run build` | Production build into `.output/` |
| `npm run preview` | Serve the production build locally |
| `npm run generate` | Pre-render a static version of the site |
| `npm run typecheck` | Full TypeScript + Vue template type-check (`vue-tsc`) |
| `npm test` | Run the unit tests once (Vitest) |
| `npm run test:watch` | Run tests in watch mode |

## Environment variables

All optional – defaults are set in `nuxt.config.ts`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NUXT_PUBLIC_USE_MOCK_API` | `true` | `false` sends requests to a real backend |
| `NUXT_PUBLIC_API_BASE_URL` | – | Base URL of the real backend |
| `NUXT_PUBLIC_MOCK_LATENCY_MS` | `450` | Simulated network delay (shows loading skeletons) |
| `NUXT_PUBLIC_MOCK_FAIL_RATE` | `0` | 0–1 chance a mock request fails (shows error states) |

## Trying the app

- **Search**: type “ba” in the hero search to see suggestions (destinations, countries and hotels).
- **Filters**: on **Hotels**, combine price, rating, type, facilities and “deals only”; the URL updates so searches are shareable.
- **Booking**: open a hotel → pick dates, guests and a room → **Reserve now** → complete guest details → pay with test card `4242 4242 4242 4242`, any future expiry, any CVC.
- **Promo codes**: `SUMMER25` (resorts & villas), `CITY15` (boutique, apartments, hostels), `WELCOME10` (any stay). Stays of 7+ nights get 10% off automatically. Only the best discount applies.
- **Dashboard**: upcoming/past bookings (cancel with confirmation), saved hotels and destinations, travel-spend chart, profile settings, theme and a “reset demo data” action.
- **Error states**: set `NUXT_PUBLIC_MOCK_FAIL_RATE=0.5` and reload.

Bookings, wishlist, profile and theme are kept in the browser’s `localStorage`.

## Project structure

```
app/
  assets/css/      Tailwind 4 theme (colours, fonts, component classes)
  components/      UI primitives, layout, search, hotel, booking, dashboard, home
  composables/     useStayQuote (shared live pricing/availability)
  data/            Mock catalogue (destinations, hotels, packages, offers)
  layouts/         default + dashboard layouts
  pages/           File-based routes
  plugins/         API configuration, localStorage persistence
  services/        API client + catalogue/booking services
  stores/          Pinia stores (search, wishlist, bookings, user, theme, toast)
  types/           Domain types
  utils/           Pure business logic (pricing, dates, search, validation)
tests/             Vitest unit tests
```

## Verification status

See the “Verification” section of [ARCHITECTURE.md](./ARCHITECTURE.md) for exactly what has and has not been tested.

## Credits

Photography is loaded from the Unsplash CDN. If an image fails to load, a branded gradient placeholder is shown. Maps use OpenStreetMap embeds.
