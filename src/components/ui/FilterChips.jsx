import { useId } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/cn'

/**
 * Single-select filter with spring-gliding active Cherenkov pill.
 */
export default function FilterChips({ options, value, onChange, label }) {
  const groupId = useId()

  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative h-9 rounded-md border px-3.5 text-sm font-medium transition-colors duration-200',
              active
                ? 'border-glow-500/60 text-glow-700'
                : 'border-line bg-surface text-navy-900 hover:border-glow-500/40',
            )}
          >
            {active && (
              <motion.span
                layoutId={`chip-pill-${groupId}`}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="pointer-events-none absolute inset-0 rounded-[inherit] border border-glow-500 bg-glow-500/15 shadow-[0_0_16px_-4px_rgba(25,181,216,0.45)]"
              />
            )}
            <span className="relative z-10">
              {o.label}
              {o.count != null && (
                <span className={cn('ml-1.5 tabular-nums', active ? 'text-glow-700/85' : 'text-muted')}>
                  {o.count}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
