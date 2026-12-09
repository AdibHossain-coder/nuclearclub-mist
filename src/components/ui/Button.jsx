import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

const base =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap ' +
  'transition-colors disabled:pointer-events-none disabled:opacity-50'

const variants = {
  primary: 'bg-navy-900 text-white hover:bg-navy-700',
  accent: 'bg-fuel-500 text-navy-950 hover:bg-[#f0b25a]',
  outline: 'border border-navy-900/25 bg-transparent text-navy-900 hover:border-navy-900 hover:bg-navy-900/5',
  ghost: 'text-navy-900 hover:bg-navy-900/8',
  light: 'bg-white text-navy-900 hover:bg-navy-100',
  danger: 'bg-danger-700 text-white hover:bg-[#8a1a1a]',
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
