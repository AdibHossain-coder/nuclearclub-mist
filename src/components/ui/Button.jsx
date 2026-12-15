import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

const base =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap ' +
  'transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50'

const variants = {
  primary:
    'bg-glow-500 text-slate-950 font-semibold shadow-[0_0_22px_-6px_rgba(25,181,216,0.55)] hover:bg-cyan-300 hover:shadow-[0_0_28px_-4px_rgba(34,211,238,0.75)]',
  accent:
    'bg-fuel-500 text-slate-950 font-semibold shadow-[0_0_22px_-6px_rgba(230,162,60,0.5)] hover:bg-amber-300',
  outline:
    'border border-line bg-surface/60 text-navy-900 hover:border-glow-500 hover:bg-glow-500/10 hover:text-glow-700',
  ghost: 'text-navy-900 hover:bg-navy-100',
  light: 'bg-white text-slate-950 hover:bg-slate-100',
  danger: 'bg-danger-700 text-white hover:opacity-90',
}

const sizes = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-12 px-6 text-base',
}

/**
 * <Button to="/login">…</Button>        → router link
 * <Button href="https://…">…</Button>   → external link
 * <Button onClick={…}>…</Button>        → <button>
 */
export default function Button({ to, href, variant = 'primary', size = 'md', className, children, ...props }) {
  const classes = cn(base, variants[variant], sizes[size], className)
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>
  if (href) {
    return <a href={href} className={classes} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
  }
  return <button type="button" className={classes} {...props}>{children}</button>
}
