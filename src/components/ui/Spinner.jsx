import { cn } from '@/lib/cn'

export default function Spinner({ className, label = 'Loading' }) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-muted', className)}>
      <span className="size-5 animate-spin rounded-full border-2 border-navy-300 border-t-glow-700" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  )
}
