import { cn } from '@/lib/cn'

const widths = { default: 'max-w-7xl', narrow: 'max-w-3xl' }

/** Page width + gutters. `as` lets a section render as <section>, <header>, etc. */
export default function Container({ as: Tag = 'div', size = 'default', className, children, ...props }) {
  return (
    <Tag className={cn('mx-auto w-full px-5 sm:px-8', widths[size], className)} {...props}>
      {children}
    </Tag>
  )
}
