import { useEffect, useRef } from 'react'

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY
/** True when a Turnstile site key is configured. Must match the CAPTCHA setting in Supabase Auth. */
export const captchaEnabled = Boolean(SITE_KEY)

let scriptPromise
function loadScript() {
  if (window.turnstile) return Promise.resolve()
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true
    s.onload = resolve
    s.onerror = () => { scriptPromise = undefined; reject(new Error('Turnstile failed to load')) }
    document.head.appendChild(s)
  })
  return scriptPromise
}

/**
 * Cloudflare Turnstile widget. Renders nothing when VITE_TURNSTILE_SITE_KEY is unset.
 * `onToken(token | null)` fires when the check passes, expires or errors.
 * Change `resetKey` (e.g. after a failed submit) to get a fresh challenge — tokens are single-use.
 */
export default function Turnstile({ onToken, resetKey = 0 }) {
  const box = useRef(null)
  const widget = useRef(null)
  const cb = useRef(onToken)
  useEffect(() => { cb.current = onToken })

  useEffect(() => {
    if (!SITE_KEY) return undefined
    let cancelled = false
    loadScript()
      .then(() => {
        if (cancelled || !box.current) return
        widget.current = window.turnstile.render(box.current, {
          sitekey: SITE_KEY,
          callback: (t) => cb.current?.(t),
          'expired-callback': () => cb.current?.(null),
          'error-callback': () => cb.current?.(null),
        })
      })
      .catch(() => cb.current?.(null))
    return () => {
      cancelled = true
      if (widget.current != null) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [])

  useEffect(() => {
    if (resetKey && widget.current != null) window.turnstile?.reset(widget.current)
    cb.current?.(null)
  }, [resetKey])

  if (!SITE_KEY) return null
  return <div ref={box} className="min-h-[65px]" />
}
