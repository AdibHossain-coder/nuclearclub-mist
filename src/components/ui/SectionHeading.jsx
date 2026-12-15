import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export default function SectionHeading({ title, children, to, linkLabel = 'View all', onDark = false, className, id }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-2', className)}>
      <div>
        <h2 id={id} className="text-3xl sm:text-4xl">{title}</h2>
        {children && <p className={cn('mt-2 max-w-2xl', onDark ? 'text-navy-300' : 'text-muted')}>{children}</p>}
      </div>
      {to && (
        <Link
          to={to}
          className={cn(
            'group inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-current/40 underline-offset-4 transition-colors',
            onDark ? 'text-glow-500 hover:text-white' : 'text-glow-700 hover:text-navy-900',
          )}
        >
          {linkLabel}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
