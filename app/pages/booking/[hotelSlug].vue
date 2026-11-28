<script setup lang="ts">
import { ArrowLeft, ArrowRight, CreditCard, LoaderCircle, Lock, ShieldCheck, Tag } from 'lucide-vue-next'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { COUNTRY_OPTIONS } from '~/data/content'
import { hotelService } from '~/services/catalogService'
import { useBookingsStore } from '~/stores/bookings'
import { useToastStore } from '~/stores/toast'
import { useUserStore } from '~/stores/user'
import { formatCardNumber, formatExpiry } from '~/utils/card'
import { addDays, parseISODate, todayISO } from '~/utils/dates'
import { formatCurrency, formatDateRange, guestsLabel, pluralize } from '~/utils/format'
import { guestDetailsSchema, paymentSchema } from '~/utils/validation'

useSeoMeta({ title: 'Checkout', robots: 'noindex' })

const route = useRoute()
const slug = route.params.hotelSlug as string
const toast = useToastStore()
const user = useUserStore()
const bookings = useBookingsStore()

const { data: hotel, error, status, refresh } = await useAsyncData(`checkout-${slug}`, () => hotelService.getBySlug(slug))

// Restore the stay from the URL so the checkout can be refreshed or shared.
const roomId = ref(String(route.query.room ?? hotel.value?.rooms[0]?.id ?? ''))
const promoInput = ref('')
const promoCode = ref('')
const { search, room, price, problem, promo } = useStayQuote(hotel, roomId, promoCode)
{
  const q = route.query
  const checkIn = String(q.checkIn ?? '')
  const checkOut = String(q.checkOut ?? '')
  if (parseISODate(checkIn) && parseISODate(checkOut)) search.setDates(checkIn, checkOut)
  search.setGuests({ adults: Number(q.adults) || search.adults, children: Number(q.children) || 0, rooms: Number(q.rooms) || search.rooms })
}
watch(hotel, (h) => {
  if (h && !h.rooms.some((r) => r.id === roomId.value)) roomId.value = h.rooms[0]?.id ?? ''
})
watch(
  () => search.checkIn,
  (checkIn) => {
    if (search.checkOut <= checkIn) search.checkOut = addDays(checkIn, 1)
  },
)

const STEPS = ['Your stay', 'Guest details', 'Payment']
const step = ref(1)
const formError = ref<string | null>(null)

/* Step 2 – guest details (prefilled from the demo profile) */
const guestForm = useForm({
  validationSchema: toTypedSchema(guestDetailsSchema),
  initialValues: {
    firstName: user.profile.firstName,
    lastName: user.profile.lastName,
    email: user.profile.email,
    phone: user.profile.phone,
    country: user.profile.country,
    arrivalTime: '',
    specialRequests: '',
  },
})
const [firstName, firstNameAttrs] = guestForm.defineField('firstName')
const [lastName, lastNameAttrs] = guestForm.defineField('lastName')
const [email, emailAttrs] = guestForm.defineField('email')
const [phone, phoneAttrs] = guestForm.defineField('phone')
const [country, countryAttrs] = guestForm.defineField('country')
const [arrivalTime] = guestForm.defineField('arrivalTime')
const [specialRequests] = guestForm.defineField('specialRequests')

/* Step 3 – simulated card payment (never stored or transmitted) */
const paymentForm = useForm({
  validationSchema: toTypedSchema(paymentSchema),
  initialValues: { cardName: '', cardNumber: '', expiry: '', cvc: '', acceptTerms: false },
})
const [cardName, cardNameAttrs] = paymentForm.defineField('cardName')
const [cardNumber] = paymentForm.defineField('cardNumber')
const [expiry] = paymentForm.defineField('expiry')
const [cvc, cvcAttrs] = paymentForm.defineField('cvc')
const [acceptTerms] = paymentForm.defineField('acceptTerms')

function guestDetails() {
  const g = guestForm.values
  return {
    firstName: g.firstName?.trim() ?? '',
    lastName: g.lastName?.trim() ?? '',
    email: g.email?.trim() ?? '',
    phone: g.phone?.trim() ?? '',
    country: g.country ?? '',
    arrivalTime: g.arrivalTime || undefined,
    specialRequests: g.specialRequests?.trim() || undefined,
  }
}

function applyPromo() {
  promoCode.value = promoInput.value.trim().toUpperCase()
  if (!promoCode.value) return
  if (promo.value?.valid) toast.success('Promo applied', promo.value.message)
  else toast.error('Promo not applied', promo.value?.message)
}

async function next() {
  formError.value = null
  if (step.value === 1) {
    if (problem.value) {
      formError.value = problem.value
      return
    }
    step.value = 2
  } else if (step.value === 2) {
    const { valid } = await guestForm.validate()
    if (!valid) {
      formError.value = 'Please fix the highlighted fields.'
      return
    }
    step.value = 3
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const pay = paymentForm.handleSubmit(
  async (payment) => {
    formError.value = null
    if (!hotel.value || !room.value || problem.value) {
      formError.value = problem.value ?? 'Please review your stay.'
      step.value = 1
      return
    }
    try {
      await new Promise((r) => setTimeout(r, 1200)) // simulated payment authorisation
      const booking = await bookings.create({
        stay: {
          hotelId: hotel.value.id,
          roomId: room.value.id,
          checkIn: search.checkIn,
          checkOut: search.checkOut,
          guests: { adults: search.adults, children: search.children },
          rooms: search.rooms,
        },
        guest: guestDetails(),
        promoCode: promo.value?.valid ? promoCode.value : undefined,
        paymentLast4: payment.cardNumber.slice(-4),
      })
      toast.success('Booking confirmed!', `${booking.hotelName} · ${booking.reference}`)
      await navigateTo(`/booking/confirmation/${booking.id}`, { replace: true })
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Payment could not be completed.'
      formError.value = message
      toast.error('Booking failed', message)
    }
  },
  () => {
    formError.value = 'Please check your payment details.'
  },
)

const processing = computed(() => paymentForm.isSubmitting.value)
const today = todayISO()
</script>

<template>
  <div class="container-page py-10">
    <UiErrorState v-if="error" :retrying="status === 'pending'" title="We couldn’t load this hotel" @retry="refresh()" />

    <div v-else-if="status === 'pending' || !hotel" class="grid gap-8 lg:grid-cols-[1fr_380px]" aria-busy="true">
      <div class="skeleton h-[480px] rounded-2xl" />
      <div class="skeleton h-[480px] rounded-2xl" />
    </div>

    <template v-else>
      <NuxtLink :to="`/hotels/${hotel.slug}`" class="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700">
        <ArrowLeft class="size-4" aria-hidden="true" />Back to {{ hotel.name }}
      </NuxtLink>
      <h1 class="text-3xl font-semibold sm:text-4xl">Complete your booking</h1>
      <div class="mt-6 max-w-2xl"><CheckoutSteps :current="step" :steps="STEPS" @go="(s) => (step = s)" /></div>

      <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div class="min-w-0">
          <p v-if="formError" role="alert" class="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">{{ formError }}</p>

          <!-- Step 1: stay -->
          <section v-show="step === 1" class="card p-6" aria-labelledby="step1-title">
            <h2 id="step1-title" class="font-sans text-xl font-semibold">Your stay</h2>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label for="co-check-in" class="label">Check-in</label>
                <input id="co-check-in" v-model="search.checkIn" type="date" class="input" :min="today" />
              </div>
              <div>
                <label for="co-check-out" class="label">Check-out</label>
                <input id="co-check-out" v-model="search.checkOut" type="date" class="input" :min="addDays(search.checkIn, 1)" />
              </div>
              <GuestPicker v-model:adults="search.adults" v-model:children="search.children" v-model:rooms="search.rooms" />
              <div>
                <label for="co-room" class="label">Room type</label>
                <select id="co-room" v-model="roomId" class="input">
                  <option v-for="r in hotel.rooms" :key="r.id" :value="r.id">{{ r.name }} (sleeps {{ r.maxGuests }})</option>
                </select>
              </div>
            </div>
            <div v-if="room" class="mt-6 flex gap-4 rounded-2xl bg-ink-50 p-4 dark:bg-ink-800/50">
              <UiImage :src="room.image" :alt="room.name" class="size-20 shrink-0 rounded-xl" />
              <div class="text-sm">
                <p class="font-semibold text-ink-900 dark:text-white">{{ room.name }}</p>
                <p class="mt-1 text-ink-500">{{ room.description }}</p>
                <p class="mt-1" :class="room.refundable ? 'text-brand-700 dark:text-brand-300' : 'text-ink-500'">{{ room.refundable ? 'Free cancellation up to 48h before arrival' : 'Non-refundable rate' }}</p>
              </div>
            </div>
          </section>

          <!-- Step 2: guest details -->
          <section v-show="step === 2" class="card p-6" aria-labelledby="step2-title">
            <h2 id="step2-title" class="font-sans text-xl font-semibold">Lead guest details</h2>
            <p class="mt-1 text-sm text-ink-500">We’ll send your confirmation to this email.</p>
            <form class="mt-5 grid gap-4 sm:grid-cols-2" novalidate @submit.prevent="next">
              <div>
                <label for="g-first" class="label">First name</label>
                <input id="g-first" v-model="firstName" v-bind="firstNameAttrs" class="input" :class="{ 'input-error': guestForm.errors.value.firstName }" autocomplete="given-name" :aria-invalid="!!guestForm.errors.value.firstName" aria-describedby="g-first-err" />
                <p v-if="guestForm.errors.value.firstName" id="g-first-err" class="field-error">{{ guestForm.errors.value.firstName }}</p>
              </div>
              <div>
                <label for="g-last" class="label">Last name</label>
                <input id="g-last" v-model="lastName" v-bind="lastNameAttrs" class="input" :class="{ 'input-error': guestForm.errors.value.lastName }" autocomplete="family-name" :aria-invalid="!!guestForm.errors.value.lastName" aria-describedby="g-last-err" />
                <p v-if="guestForm.errors.value.lastName" id="g-last-err" class="field-error">{{ guestForm.errors.value.lastName }}</p>
              </div>
              <div>
                <label for="g-email" class="label">Email</label>
                <input id="g-email" v-model="email" v-bind="emailAttrs" type="email" class="input" :class="{ 'input-error': guestForm.errors.value.email }" autocomplete="email" :aria-invalid="!!guestForm.errors.value.email" aria-describedby="g-email-err" />
                <p v-if="guestForm.errors.value.email" id="g-email-err" class="field-error">{{ guestForm.errors.value.email }}</p>
              </div>
              <div>
                <label for="g-phone" class="label">Phone</label>
                <input id="g-phone" v-model="phone" v-bind="phoneAttrs" type="tel" class="input" :class="{ 'input-error': guestForm.errors.value.phone }" autocomplete="tel" :aria-invalid="!!guestForm.errors.value.phone" aria-describedby="g-phone-err" />
                <p v-if="guestForm.errors.value.phone" id="g-phone-err" class="field-error">{{ guestForm.errors.value.phone }}</p>
              </div>
              <div>
                <label for="g-country" class="label">Country of residence</label>
                <select id="g-country" v-model="country" v-bind="countryAttrs" class="input" :class="{ 'input-error': guestForm.errors.value.country }" :aria-invalid="!!guestForm.errors.value.country">
                  <option value="">Select a country</option>
                  <option v-for="c in COUNTRY_OPTIONS" :key="c" :value="c">{{ c }}</option>
                </select>
                <p v-if="guestForm.errors.value.country" class="field-error">{{ guestForm.errors.value.country }}</p>
              </div>
              <div>
                <label for="g-arrival" class="label">Estimated arrival <span class="font-normal text-ink-400">(optional)</span></label>
                <select id="g-arrival" v-model="arrivalTime" class="input">
                  <option value="">I don’t know yet</option>
                  <option v-for="t in ['12:00–15:00', '15:00–18:00', '18:00–21:00', 'After 21:00']" :key="t" :value="t">{{ t }}</option>
                </select>
              </div>
              <div class="sm:col-span-2">
                <label for="g-requests" class="label">Special requests <span class="font-normal text-ink-400">(optional)</span></label>
                <textarea id="g-requests" v-model="specialRequests" rows="3" class="input" placeholder="Quiet room, late check-in, celebrating an anniversary…" />
                <p v-if="guestForm.errors.value.specialRequests" class="field-error">{{ guestForm.errors.value.specialRequests }}</p>
              </div>
              <button type="submit" class="sr-only">Continue</button>
            </form>
          </section>

          <!-- Step 3: payment -->
          <section v-show="step === 3" class="card p-6" aria-labelledby="step3-title">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 id="step3-title" class="font-sans text-xl font-semibold">Payment</h2>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                Demo mode – no real payment is taken
              </span>
            </div>
            <p class="mt-1 text-sm text-ink-500">Use test card <code class="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-ink-800 dark:bg-ink-800 dark:text-ink-200">4242 4242 4242 4242</code>, any future expiry and any CVC.</p>
            <form id="payment-form" class="mt-5 grid gap-4 sm:grid-cols-2" novalidate @submit="pay">
              <div class="sm:col-span-2">
                <label for="p-name" class="label">Name on card</label>
                <input id="p-name" v-model="cardName" v-bind="cardNameAttrs" class="input" :class="{ 'input-error': paymentForm.errors.value.cardName }" autocomplete="cc-name" :aria-invalid="!!paymentForm.errors.value.cardName" />
                <p v-if="paymentForm.errors.value.cardName" class="field-error">{{ paymentForm.errors.value.cardName }}</p>
              </div>
              <div class="sm:col-span-2">
                <label for="p-number" class="label">Card number</label>
                <div class="relative">
                  <CreditCard class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                  <input
                    id="p-number"
                    :value="cardNumber"
                    inputmode="numeric"
                    autocomplete="cc-number"
                    class="input pl-10 font-mono tracking-wider"
                    :class="{ 'input-error': paymentForm.errors.value.cardNumber }"
                    placeholder="1234 5678 9012 3456"
                    :aria-invalid="!!paymentForm.errors.value.cardNumber"
                    @input="cardNumber = formatCardNumber(($event.target as HTMLInputElement).value)"
                  />
                </div>
                <p v-if="paymentForm.errors.value.cardNumber" class="field-error">{{ paymentForm.errors.value.cardNumber }}</p>
              </div>
              <div>
                <label for="p-expiry" class="label">Expiry (MM/YY)</label>
                <input
                  id="p-expiry"
                  :value="expiry"
                  inputmode="numeric"
                  autocomplete="cc-exp"
                  placeholder="MM/YY"
                  class="input font-mono"
                  :class="{ 'input-error': paymentForm.errors.value.expiry }"
                  :aria-invalid="!!paymentForm.errors.value.expiry"
                  @input="expiry = formatExpiry(($event.target as HTMLInputElement).value)"
                />
                <p v-if="paymentForm.errors.value.expiry" class="field-error">{{ paymentForm.errors.value.expiry }}</p>
              </div>
              <div>
                <label for="p-cvc" class="label">CVC</label>
                <input id="p-cvc" v-model="cvc" v-bind="cvcAttrs" inputmode="numeric" maxlength="4" autocomplete="cc-csc" class="input font-mono" :class="{ 'input-error': paymentForm.errors.value.cvc }" :aria-invalid="!!paymentForm.errors.value.cvc" />
                <p v-if="paymentForm.errors.value.cvc" class="field-error">{{ paymentForm.errors.value.cvc }}</p>
              </div>
              <div class="sm:col-span-2">
                <label class="flex items-start gap-3 text-sm text-ink-600 dark:text-ink-300">
                  <input v-model="acceptTerms" type="checkbox" class="mt-0.5 size-4 accent-brand-700" />
                  <span>I agree to the <NuxtLink to="/info/terms" target="_blank" class="font-medium text-brand-700 underline dark:text-brand-300">booking terms</NuxtLink> and the hotel’s cancellation policy.</span>
                </label>
                <p v-if="paymentForm.errors.value.acceptTerms" class="field-error">{{ paymentForm.errors.value.acceptTerms }}</p>
              </div>
            </form>
          </section>

          <div class="mt-6 flex items-center justify-between gap-3">
            <button v-if="step > 1" type="button" class="btn-secondary" :disabled="processing" @click="step--">
              <ArrowLeft class="size-4" aria-hidden="true" />Back
            </button>
            <span v-else />
            <button v-if="step < 3" type="button" class="btn-primary px-6" @click="next">
              Continue <ArrowRight class="size-4" aria-hidden="true" />
            </button>
            <button v-else type="submit" form="payment-form" class="btn-accent px-6" :disabled="processing">
              <LoaderCircle v-if="processing" class="size-4 animate-spin" aria-hidden="true" />
              <Lock v-else class="size-4" aria-hidden="true" />
              {{ processing ? 'Processing…' : price ? `Pay ${formatCurrency(price.total, true)}` : 'Pay now' }}
            </button>
          </div>
        </div>

        <!-- Summary -->
        <aside class="lg:sticky lg:top-24 lg:self-start" aria-label="Booking summary">
          <div class="card overflow-hidden">
            <UiImage :src="hotel.images[0] ?? ''" :alt="hotel.name" class="aspect-[16/8]" />
            <div class="p-5">
              <p class="text-xs font-medium text-ink-500">{{ hotel.type }} · {{ hotel.destinationName }}</p>
              <h2 class="mt-1 font-sans text-lg font-semibold">{{ hotel.name }}</h2>
              <UiRating class="mt-2" :score="hotel.rating" :reviews="hotel.reviewCount" size="sm" />
              <dl class="mt-5 space-y-2 border-t border-ink-100 pt-4 text-sm dark:border-ink-800">
                <div class="flex justify-between gap-4"><dt class="text-ink-500">Dates</dt><dd class="text-right font-medium">{{ formatDateRange(search.checkIn, search.checkOut) }}</dd></div>
                <div class="flex justify-between gap-4"><dt class="text-ink-500">Length</dt><dd class="font-medium">{{ pluralize(search.nights, 'night') }}</dd></div>
                <div class="flex justify-between gap-4"><dt class="text-ink-500">Guests</dt><dd class="text-right font-medium">{{ guestsLabel(search.adults, search.children) }}</dd></div>
                <div class="flex justify-between gap-4"><dt class="text-ink-500">Room</dt><dd class="text-right font-medium">{{ search.rooms }} × {{ room?.name ?? '—' }}</dd></div>
              </dl>

              <form class="mt-5 flex gap-2" @submit.prevent="applyPromo">
                <label for="promo" class="sr-only">Promo code</label>
                <div class="relative flex-1">
                  <Tag class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                  <input id="promo" v-model="promoInput" class="input py-2 pl-9 uppercase" placeholder="Promo code" />
                </div>
                <button type="submit" class="btn-secondary py-2">Apply</button>
              </form>
              <p v-if="promoCode && promo" class="mt-2 text-xs" :class="promo.valid ? 'text-brand-700 dark:text-brand-300' : 'text-red-600'">{{ promo.message }}</p>

              <div v-if="price" class="mt-5 rounded-2xl bg-ink-50 p-4 dark:bg-ink-800/60">
                <PriceSummary :price="price" />
              </div>
              <p v-else class="mt-5 text-sm text-red-600">{{ problem }}</p>
              <p class="mt-4 flex items-center gap-2 text-xs text-ink-500"><ShieldCheck class="size-4 text-brand-600" aria-hidden="true" />Card details are validated in your browser and never stored.</p>
            </div>
          </div>
        </aside>
      </div>

      <!-- Processing overlay -->
      <Transition enter-active-class="transition" enter-from-class="opacity-0" leave-active-class="transition" leave-to-class="opacity-0">
        <div v-if="processing" class="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 backdrop-blur-sm" role="status" aria-live="assertive">
          <div class="card flex flex-col items-center gap-4 px-10 py-8">
            <LoaderCircle class="size-10 animate-spin text-brand-600" aria-hidden="true" />
            <p class="font-semibold">Confirming your booking…</p>
            <p class="text-sm text-ink-500">Securely contacting {{ hotel.name }}</p>
          </div>
        </div>
      </Transition>
    </template>
  </div>
</template>
