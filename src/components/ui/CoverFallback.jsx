import { useId } from 'react'
import { cn } from '@/lib/cn'

/** Shown instead of a photo when an item has no cover image: hex lattice + reactor-core mark. */
export default function CoverFallback({ className }) {
  const id = useId()
  return (
    <div className={cn('on-dark relative overflow-hidden bg-navy-900', className)} aria-hidden="true">
      <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={id} width="34.64" height="60" patternUnits="userSpaceOnUse" patternTransform="scale(0.7)">
            <path
              d="M17.32 0 L34.64 10 L34.64 30 L17.32 40 L0 30 L0 10 Z M17.32 40 L17.32 60 M0 30 L0 50 M34.64 30 L34.64 50"
              fill="none" stroke="#2a5c8d" strokeWidth="1" strokeOpacity="0.55"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      <svg viewBox="0 0 32 32" className="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2">
        <polygon points="16,1.5 28.5,8.75 28.5,23.25 16,30.5 3.5,23.25 3.5,8.75" fill="#0b2239" />
        <circle cx="16" cy="16" r="6.5" fill="none" stroke="#19B5D8" strokeWidth="1.8" />
        <circle cx="16" cy="16" r="2.2" fill="#E6A23C" />
      </svg>
    </div>
  )
}
