/** True when an API/Nuxt error represents a missing resource. */
export function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const e = error as { statusCode?: number; status?: number; message?: string; cause?: unknown }
  if (e.statusCode === 404 || e.status === 404) return true
  if (typeof e.message === 'string' && /not found/i.test(e.message)) return true
  return e.cause ? isNotFoundError(e.cause) : false
}
