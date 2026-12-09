import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useModalBehavior } from '@/hooks/useModalBehavior'

const iconBtn =
  'grid size-11 place-items-center rounded-md bg-white/10 text-white hover:bg-white/20'

function Viewer({ items, index, onIndex, onClose }) {
  const ref = useRef(null)
  const touchX = useRef(null)
  useModalBehavior(ref, onClose)

  const count = items.length
  const item = items[index]
  const go = (d) => onIndex((index + d + count) % count)

  useEffect(() => {
    const onKey = (e) => {
      if (count < 2) return
      if (e.key === 'ArrowLeft') onIndex((index - 1 + count) % count)
      if (e.key === 'ArrowRight') onIndex((index + 1) % count)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [index, count, onIndex])

  // preload the neighbours so next/previous feels instant
  useEffect(() => {
    ;[index - 1, index + 1].forEach((i) => {
      const n = items[(i + count) % count]
      if (n) new Image().src = n.src
    })
  }, [index, items, count])

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${count}${item.title ? `: ${item.title}` : ''}`}
      tabIndex={-1}
      className="on-dark fixed inset-0 z-50 flex flex-col bg-navy-950/95 text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        if (touchX.current == null || count < 2) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        touchX.current = null
      }}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <p className="text-sm tabular-nums text-navy-300" aria-live="polite">{index + 1} / {count}</p>
        <button type="button" onClick={onClose} aria-label="Close photo viewer" className={iconBtn}>
          <X className="size-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        {count > 1 && (
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${iconBtn} absolute left-2 z-10 sm:left-4`}>
            <ChevronLeft className="size-6" />
          </button>
        )}
        <img
          key={item.src}
          src={item.src}
          alt={item.alt ?? ''}
          className="max-h-full max-w-full object-contain"
          draggable={false}
        />
        {count > 1 && (
          <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${iconBtn} absolute right-2 z-10 sm:right-4`}>
            <ChevronRight className="size-6" />
          </button>
        )}
      </div>

      {(item.title || item.caption || item.meta) && (
        <div className="mx-auto w-full max-w-3xl px-5 py-4 text-center">
          {item.title && <p className="text-lg font-semibold">{item.title}</p>}
          {item.caption && <p className="mt-1 text-navy-100">{item.caption}</p>}
          {item.meta && <p className="mt-1 text-sm text-navy-300">{item.meta}</p>}
        </div>
      )}
    </motion.div>
  )
}

/**
 * Full-screen photo viewer.
 *   items: [{ src, alt?, title?, caption?, meta? }]   index: number | null (null = closed)
 */
export default function Lightbox({ items, index, onIndex, onClose }) {
  const open = index != null && items[index]
  return createPortal(
    <AnimatePresence>{open && <Viewer items={items} index={index} onIndex={onIndex} onClose={onClose} />}</AnimatePresence>,
    document.body,
  )
}
