import { configureApi } from '~/services/apiClient'

/** Configures the API transport from runtime config (see .env.example). */
export default defineNuxtPlugin(() => {
  const { public: env } = useRuntimeConfig()
  configureApi({
    baseUrl: String(env.apiBaseUrl ?? ''),
    useMock: String(env.useMockApi) !== 'false',
    latencyMs: Number(env.mockLatencyMs ?? 0),
    failRate: Number(env.mockFailRate ?? 0),
  })
})
