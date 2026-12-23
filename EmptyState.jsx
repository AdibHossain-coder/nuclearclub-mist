import { cn } from '@/lib/cn'

/** Empty lists are an invitation to act: say what is missing and what to do next. */
export default function EmptyState({ title, children, action, className, as: Heading = 'p' }) {
  return (
    <div className={cn('rounded-lg border border-dashed border-navy-300 bg-surface/60 px-6 py-12 text-center', className)}>
      <Heading className="text-lg font-semibold">{title}</Heading>
      {children && <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}
