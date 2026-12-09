import { useEffect, useRef } from 'react'

const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/**
 * Dialog accessibility in one place: moves focus into the dialog, traps Tab inside it,
 * closes on Escape, locks page scroll, and returns focus to whatever opened it.
 * Attach `ref` to the dialog element (give it tabIndex={-1}).
 */
export function useModalBehavior(ref, onClose) {
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose })

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const opener = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const items = () => [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
    ;(items()[0] ?? node).focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current?.()
      } else if (e.key === 'Tab') {
        const list = items()
        if (list.length === 0) { e.preventDefault(); return }
        const first = list[0]
        const last = list[list.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
        else if (!node.contains(document.activeElement)) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [ref])
}
