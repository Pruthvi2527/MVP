export function isEmailNotConfirmedError(error: unknown): boolean {
  const message = getErrorMessage(error).toLowerCase()
  return message.includes('email not confirmed') || message.includes('email_not_confirmed')
}

export function getErrorMessage(error: unknown): string {
  if (typeof error === 'string' && error) return error

  if (error instanceof Error) {
    const msg = error.message?.trim()
    if (msg && msg !== '{}') return msg
  }

  if (typeof error === 'object' && error !== null) {
    const e = error as Record<string, unknown>

    if (typeof e.msg === 'string' && e.msg) return e.msg
    if (typeof e.message === 'string' && e.message && e.message !== '{}') return e.message
    if (typeof e.error_description === 'string') return e.error_description
    if (typeof e.details === 'string' && e.details) return e.details

    if (e.__isAuthError && e.status === 500) {
      return 'Database setup error. Open Supabase → SQL Editor, run supabase/fix-registration.sql, then try again.'
    }
    if (e.status === 500) {
      return 'Server error. Run supabase/fix-registration.sql in your Supabase SQL Editor.'
    }
    if (typeof e.code === 'string') {
      return `Request failed (${e.code}). Please try again.`
    }
  }

  return 'Something went wrong. Please try again.'
}

export function formatFieldError(message: unknown): string | undefined {
  if (typeof message === 'string' && message !== '{}') return message
  if (message && typeof message === 'object') return getErrorMessage(message)
  return undefined
}
