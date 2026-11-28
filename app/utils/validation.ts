import { z } from 'zod'
import { expiryInFuture, luhnValid } from './card'

/** Zod schemas shared by VeeValidate forms (via @vee-validate/zod) and unit tests. */

const phoneRegex = /^\+?[0-9\s()-]{7,20}$/

export const guestDetailsSchema = z.object({
  firstName: z.string().trim().min(2, 'Enter your first name'),
  lastName: z.string().trim().min(2, 'Enter your last name'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid phone number'),
  country: z.string().min(1, 'Select your country of residence'),
  arrivalTime: z.string().optional(),
  specialRequests: z.string().max(500, 'Keep requests under 500 characters').optional(),
})

/** Simulated checkout – card data is validated in the browser and never stored or sent anywhere. */
export const paymentSchema = z.object({
  cardName: z.string().trim().min(3, 'Enter the name on the card'),
  cardNumber: z
    .string()
    .transform((v) => v.replace(/\s+/g, ''))
    .refine((v) => /^\d{16}$/.test(v), 'Card number must be 16 digits')
    .refine((v) => luhnValid(v), 'This card number is not valid'),
  expiry: z.string().refine((v) => expiryInFuture(v), 'Use MM/YY and a future date'),
  cvc: z.string().regex(/^\d{3,4}$/, 'CVC must be 3 or 4 digits'),
  acceptTerms: z.boolean().refine((v) => v, 'Please accept the booking terms'),
})

export const profileSchema = z.object({
  firstName: z.string().trim().min(2, 'Enter your first name'),
  lastName: z.string().trim().min(2, 'Enter your last name'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid phone number'),
  country: z.string().min(1, 'Select a country'),
})

export const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
})

export type GuestDetailsForm = z.infer<typeof guestDetailsSchema>
export type PaymentForm = z.input<typeof paymentSchema>
export type ProfileForm = z.infer<typeof profileSchema>
