import { cn } from '@/lib/cn'

/**
 * Single-select filter. options: [{ value, label, count? }]; include an "all" option yourself.
 * Rendered as toggle buttons so it works with keyboard and screen readers.
 */
export default function FilterChips({ options, value, onChange, label }) {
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
              'h-9 rounded-md border px-3.5 text-sm font-medium transition-colors',
              active
                ? 'border-navy-900 bg-navy-900 text-white'
                : 'border-navy-900/20 bg-white text-navy-900 hover:border-navy-900/50',
            )}
          >
            {o.label}
            {o.count != null && <span className={cn('ml-1.5 tabular-nums', active ? 'text-navy-300' : 'text-muted')}>{o.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
