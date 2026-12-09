import { cn } from '@/lib/cn'

const tones = {
  neutral: 'bg-navy-100 text-navy-800',
  glow: 'bg-glow-100 text-glow-700',
  fuel: 'bg-fuel-100 text-fuel-700',
  ok: 'bg-ok-100 text-ok-700',
  danger: 'bg-danger-100 text-danger-700',
  dark: 'bg-navy-900 text-white',
}

export default function Badge({ tone = 'neutral', className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium', tones[tone], className)}>
      {children}
    </span>
  )
}
