# Architecture

## Layers

```
pages / components  (UI – Vue SFCs)
        │  use
composables / stores (Pinia – shared state, orchestration)
        │  call
services             (catalogService, bookingService)
        │  via
services/apiClient   request(path, mockHandler, options)
        │                     │
   mock handler          real HTTP (fetch)
        │
utils + data          pure business logic + mock catalogue
```

- **`app/utils`** – framework-free, fully typed and unit-tested: pricing, discounts, availability, dates, search/filter/sort/pagination, URL ↔ query mapping, booking stats, card helpers, Zod schemas.
- **`app/services`** – the only place that knows about data sources. Each call goes through `request()`, which runs a local mock handler (with configurable latency and failure rate) or sends a real HTTP request. Switching to a backend means setting `NUXT_PUBLIC_USE_MOCK_API=false` and `NUXT_PUBLIC_API_BASE_URL`; the REST paths (`/hotels`, `/bookings`, …) are already defined.
- **`app/stores`** (Pinia) – `search` (trip intent shared by hero, listing, booking widget and checkout), `wishlist`, `bookings`, `user`, `theme`, `toast`.
- **`app/composables/useStayQuote`** – one source of truth for the live quote (dates validation, rooms needed, availability, discounts, price), so the hotel page and checkout always agree.
- **Components** stay presentational: they receive props, emit events and use stores only for app-wide concerns.

## Rendering

- Public pages (home, destinations, hotels, packages, info) are server-rendered for SEO.
- `/dashboard/**` and `/booking/**` render on the client only (`routeRules`), because they depend on browser-stored data.
- `plugins/persist.client.ts` restores persisted state **after** mount, so the first client render matches the server HTML (no hydration mismatches), then saves on change.
- Mock data is generated deterministically (seeded PRNG) and dates use UTC calendar days, so server and client produce identical output.
- An inline script in `<head>` applies the saved theme before first paint.

## Key decisions

- **Discounts don’t stack** – only the best of hotel deal, long-stay (7+ nights) and promo code applies; this is both realistic and easy to explain in the UI.
- **The “server” re-validates bookings** – `bookingService.create` re-checks dates, capacity, inventory and recalculates the price instead of trusting the client.
- **Filters live in the URL** – searches are shareable and survive refresh/back navigation.
- **Images degrade gracefully** – `UiImage` shows a branded gradient if a remote photo fails.
- **Tailwind component classes** sit in the `components` cascade layer so utilities in markup always override them.

## Testing

`tests/` covers the business layer with Vitest (47 tests): dates, pricing and discounts, promo codes, inventory, search/filter/sort/pagination, suggestions, URL mapping, booking helpers, mock services (including 404s, simulated failures, booking validation, cancellation), data integrity and Zod schemas.

## Verification

What was verified when this project was created (in an environment **without** access to the npm registry):

| Check | Result |
| --- | --- |
| Strict TypeScript (`strict`, `noUncheckedIndexedAccess`) on `types`, `data`, `services`, `utils` and `tests` | ✅ passes (`tsc`) |
| Unit tests (all 47, incl. Zod 3.25.76 schemas) | ✅ pass (run through a Vitest-compatible runner) |
| Every `.vue` `<script setup>` block parses as TypeScript; templates are balanced; every used component exists | ✅ |
| `npm install`, `nuxt build`, `vue-tsc` template type-check, running the app in a browser, responsive and console checks | ❌ **not yet run** – Nuxt, Vue, Tailwind and Pinia could not be installed in that environment |

Run these on your machine to complete verification:

```bash
npm install
npm test
npm run typecheck
npm run build
npm run dev   # then click through: search, filters, wishlist, booking flow, dashboard, theme, mobile widths
```
