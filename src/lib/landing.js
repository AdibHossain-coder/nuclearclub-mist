// Supabase removes the "#access_token=...&type=signup" part of the address as soon as its client starts, so
// this module (imported first in main.jsx) records how the visitor arrived before that happens.
function read() {
  if (typeof window === 'undefined') return {}
  const h = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const q = new URLSearchParams(window.location.search)
  const get = (k) => h.get(k) || q.get(k) || ''
  return {
    type: get('type'),
    errorCode: get('error_code'),
    error: get('error_description') || get('error'),
    path: window.location.pathname,
  }
}

export const landing = read()

/** True when the visitor just came from the confirmation link in their sign-up email (or from a broken/expired one). */
export const cameFromConfirmationLink =
  landing.type === 'signup' || (Boolean(landing.error) && landing.path !== '/reset-password' && landing.path !== '/login')
