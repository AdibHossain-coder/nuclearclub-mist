import { useId } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/cn'

/**
 * Single-select filter with spring-gliding active pill matching MNEC's navy palette.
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
                ? 'border-navy-900 text-white'
                : 'border-line bg-surface text-navy-900 hover:border-navy-900/45',
            )}
          >
            {active && (
              <motion.span
                layoutId={`chip-pill-${groupId}`}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="pointer-events-none absolute inset-0 rounded-[inherit] bg-navy-900 shadow-xs"
              />
            )}
            <span className="relative z-10">
              {o.label}
              {o.count != null && (
                <span className={cn('ml-1.5 tabular-nums', active ? 'text-navy-300' : 'text-muted')}>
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
