import { cn } from '@/lib/cn'

/** Horizontally scrollable table shell used by admin lists. */
export function Table({ children, caption }) {
  return (
    <div className="relative overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  )
}
export const Th = ({ className, children }) => (
  <th scope="col" className={cn('border-b border-line bg-navy-100/60 px-4 py-2.5 text-xs font-semibold text-navy-800', className)}>{children}</th>
)
export const Td = ({ className, children }) => (
  <td className={cn('border-b border-line px-4 py-3 align-top last-of-type:text-right', className)}>{children}</td>
)
