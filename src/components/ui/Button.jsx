import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

const base =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap ' +
  'transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50'

const variants = {
  primary: 'bg-fill text-on-fill shadow-xs hover:bg-fill-hover hover:shadow-md',
  accent: 'bg-fuel-500 text-navy-950 font-semibold shadow-xs hover:brightness-110 hover:shadow-md',
  outline: 'border border-navy-900/22 bg-transparent text-navy-900 hover:border-navy-900 hover:bg-navy-900/5',
  ghost: 'text-navy-900 hover:bg-navy-900/8',
  light: 'bg-white text-navy-950 hover:bg-navy-100',
  danger: 'bg-danger-fill text-white hover:brightness-90',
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
