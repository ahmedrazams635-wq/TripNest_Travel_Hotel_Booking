/**
 * Transport layer for the TripNest API.
 *
 * Every service goes through `request()`. In mock mode the handler runs locally with simulated
 * latency (and optional random failures to exercise error states). In live mode the same call is
 * sent over HTTP to `apiBaseUrl` – so connecting a real backend only means switching config.
 */

export interface ApiConfig {
  baseUrl: string
  useMock: boolean
  latencyMs: number
  /** 0–1 probability that a mock request fails (for demoing error states). */
  failRate: number
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number = 500,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const config: ApiConfig = {
  baseUrl: '',
  useMock: true,
  latencyMs: 0,
  failRate: 0,
}

export function configureApi(next: Partial<ApiConfig>): void {
  Object.assign(config, next)
}

export function getApiConfig(): Readonly<ApiConfig> {
  return config
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

interface HttpOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  query?: Record<string, unknown>
  body?: unknown
}

async function http<T>(path: string, options: HttpOptions = {}): Promise<T> {
  const url = new URL(path, config.baseUrl || 'http://localhost')
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value == null || value === '') continue
    url.searchParams.set(key, Array.isArray(value) ? value.join(',') : String(value))
  }
  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  if (!response.ok) throw new ApiError(`Request failed (${response.status})`, response.status)
  return (await response.json()) as T
}

/**
 * @param path    REST path used when talking to a real backend, e.g. `/hotels`.
 * @param mock    Local implementation used while `useMock` is true.
 * @param options HTTP method, query and body for the live request.
 */
export async function request<T>(path: string, mock: () => T, options: HttpOptions = {}): Promise<T> {
  if (!config.useMock) return http<T>(path, options)

  if (config.latencyMs > 0) await sleep(config.latencyMs * (0.6 + Math.random() * 0.8))
  if (config.failRate > 0 && Math.random() < config.failRate) {
    throw new ApiError('We couldn’t reach TripNest servers. Please try again.', 503)
  }
  // structuredClone keeps callers from mutating the mock "database".
  return structuredClone(mock())
}
