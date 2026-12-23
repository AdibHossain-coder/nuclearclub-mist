import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useModalBehavior } from '@/hooks/useModalBehavior'
import { cn } from '@/lib/cn'

function Dialog({ title, onClose, children, wide }) {
  const ref = useRef(null)
  const titleId = useId()
  useModalBehavior(ref, onClose)
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-navy-950/60 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn('max-h-[90dvh] w-full overflow-y-auto rounded-lg bg-surface shadow-lift', wide ? 'max-w-4xl' : 'max-w-lg')}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <h2 id={titleId} className="text-lg">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-md hover:bg-navy-100"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </motion.div>
  )
}

/** <Modal open={…} title="…" onClose={…}>…</Modal> */
export default function Modal({ open, ...props }) {
  return createPortal(<AnimatePresence>{open && <Dialog {...props} />}</AnimatePresence>, document.body)
}
