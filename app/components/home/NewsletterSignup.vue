<script setup lang="ts">
import { Mail, Send } from 'lucide-vue-next'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { useToastStore } from '~/stores/toast'
import { useUserStore } from '~/stores/user'
import { newsletterSchema } from '~/utils/validation'

const user = useUserStore()
const toast = useToastStore()
const { defineField, errors, handleSubmit, resetForm, isSubmitting } = useForm({ validationSchema: toTypedSchema(newsletterSchema) })
const [email, emailAttrs] = defineField('email')

const onSubmit = handleSubmit(async (values) => {
  await new Promise((r) => setTimeout(r, 500)) // simulated request
  user.subscribe(values.email)
  toast.success('You’re on the list!', `Travel inspiration will arrive at ${values.email}.`)
  resetForm()
})
</script>

<template>
  <section class="container-page" aria-labelledby="newsletter-title">
    <div class="relative overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-12 text-white sm:px-12 lg:py-16">
      <div class="absolute -top-24 -right-24 size-72 rounded-full bg-brand-600/40 blur-3xl" aria-hidden="true" />
      <div class="absolute -bottom-24 -left-10 size-72 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
      <div class="relative grid items-center gap-8 lg:grid-cols-2">
        <div>
          <p class="text-xs font-semibold tracking-[0.18em] text-brand-200 uppercase">Newsletter</p>
          <h2 id="newsletter-title" class="mt-2 text-3xl font-semibold text-white sm:text-4xl">Secret deals, straight to your inbox</h2>
          <p class="mt-3 text-brand-100/80">One email a fortnight with members-only prices, new destinations and trip ideas. Unsubscribe anytime.</p>
        </div>
        <ClientOnly>
          <div v-if="user.newsletterEmail" class="rounded-2xl bg-white/10 p-5 text-sm" role="status">
            <p class="font-semibold">You’re subscribed with {{ user.newsletterEmail }}.</p>
            <button type="button" class="mt-2 text-brand-200 underline hover:text-white" @click="user.newsletterEmail = null">Use a different email</button>
          </div>
          <form v-else class="flex flex-col gap-3 sm:flex-row sm:items-start" novalidate @submit="onSubmit">
            <div class="flex-1">
              <label for="newsletter-email" class="sr-only">Email address</label>
              <div class="relative">
                <Mail class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                <input
                  id="newsletter-email"
                  v-model="email"
                  v-bind="emailAttrs"
                  type="email"
                  autocomplete="email"
                  placeholder="you@example.com"
                  class="input py-3 pl-10"
                  :class="{ 'input-error': errors.email }"
                  :aria-invalid="!!errors.email"
                  aria-describedby="newsletter-error"
                />
              </div>
              <p v-if="errors.email" id="newsletter-error" class="mt-1.5 text-xs font-medium text-accent-100">{{ errors.email }}</p>
            </div>
            <button type="submit" class="btn-accent py-3" :disabled="isSubmitting">
              <Send class="size-4" aria-hidden="true" />{{ isSubmitting ? 'Subscribing…' : 'Subscribe' }}
            </button>
          </form>
        </ClientOnly>
      </div>
    </div>
  </section>
</template>
