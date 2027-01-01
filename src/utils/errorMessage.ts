/**
 * Get a readable message from a caught value.
 * Supabase can reject with plain objects, so this does not rely on Error.
 */
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const { message } = error
    if (typeof message === 'string' && message) return message
  }
  return fallback
}
