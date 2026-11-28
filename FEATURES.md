# Features

## Homepage (`/`)
- Transparent header over a full-bleed hero that turns solid on scroll
- Search: destination autocomplete (destinations, countries, hotels), check-in/out dates, guests and rooms picker, date validation
- Popular destinations, featured hotels, trending packages (itinerary modal), special offers (copy promo code), testimonials, newsletter signup with validation, footer

## Destinations (`/destinations`, `/destinations/:slug`)
- Search by name, country or tag; filter by country, region, budget and popularity; five sort orders; filters synced to the URL
- Detail page: hero, overview, highlights, image gallery with lightbox, travel information (best time, climate, currency, language, time zone, flight time), map, hotels in the destination, related packages, save destination

## Hotels (`/hotels`, `/hotels/:slug`)
- Destination search with suggestions; filters for price range, guest rating, accommodation type, facilities and deals; active-filter chips; mobile filter drawer
- Sort by recommended, price (both ways) or rating; grid/list layout; “load more” pagination
- Hotel cards with image, deal badge, stars, location, amenities, rating and price
- Detail page: gallery + lightbox, sticky section tabs, description, amenities, room options with live availability, reviews (score breakdown, filter by trip type, sort, show more), map + nearby places, sticky booking widget, related hotels, share and save

## Booking (`/booking/:hotelSlug`, `/booking/confirmation/:id`)
- Three-step checkout: stay (dates, guests, rooms, room type) → guest details → payment
- Live price breakdown: nightly rate × nights × rooms, best single discount (hotel deal, long-stay or promo), 12% taxes, capped service fee
- Capacity and availability checks, promo codes, VeeValidate + Zod validation
- Simulated payment (Luhn check, expiry check; card data never stored) with processing state
- Confirmation page with reference, details, price summary and print

## Dashboard (`/dashboard/*`)
- Overview: greeting, stats (trips, nights, destinations, spend), next trip countdown, monthly spend chart, recently saved
- Bookings: upcoming vs past & cancelled tabs, details, cancel with confirmation dialog
- Saved: hotels and destinations wishlists with remove
- Settings: validated profile form, light/dark/system theme, notification switches, reset demo data

## Cross-cutting
- Wishlist hearts everywhere, with toast notifications and header counter
- Light and dark themes (no flash on load), responsive layouts and mobile navigation
- Loading skeletons, empty states and error states with retry
- Accessibility: skip link, landmarks, labelled controls, ARIA combobox, dialogs with focus trap, `aria-pressed`/`aria-current`, live regions, reduced-motion support
- Persistence of bookings, wishlist, profile and theme in `localStorage`
- 404 and error page, info pages (about, help, terms, privacy)
