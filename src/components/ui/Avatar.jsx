import { User } from 'lucide-react'
import { cn } from '@/lib/cn'
import { initials } from '@/lib/format'

const HEX = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)'

/** Hexagonal portrait — the fuel-assembly shape from the logo. No name = "role not filled yet". */
export default function Avatar({ src, name, className = 'size-20' }) {
  return (
    <div
      className={cn('relative grid shrink-0 place-items-center overflow-hidden bg-navy-100 text-navy-700', className)}
      style={{ clipPath: HEX }}
    >
      {src ? (
        <img src={src} alt={name ? `Portrait of ${name}` : ''} loading="lazy" className="size-full object-cover" />
      ) : name ? (
        <span className="text-lg font-semibold" aria-hidden="true">{initials(name)}</span>
      ) : (
        <User className="size-1/2 text-navy-300" aria-hidden="true" />
      )}
    </div>
  )
}
