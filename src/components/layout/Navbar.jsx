import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutDashboard, LogIn, LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { navLinks } from '@/lib/club'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import Button from '@/components/ui/Button'
import Logo from './Logo'

const desktopLink = ({ isActive }) =>
  cn(
    'relative px-2.5 py-2 text-[0.8125rem] font-medium transition-colors xl:px-3 xl:text-sm',
    'after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-0.5 after:rounded-full after:transition-colors',
    isActive
      ? 'text-navy-950 after:bg-fuel-500'
      : 'text-navy-800/80 after:bg-transparent hover:text-navy-950 hover:after:bg-navy-300',
  )

const mobileLink = ({ isActive }) =>
  cn(
    'flex items-center justify-between rounded-md px-3 py-3 text-base font-medium',
    isActive ? 'bg-fuel-100 text-navy-950' : 'text-navy-900 hover:bg-navy-100',
  )

export default function Navbar() {
  const { isLoggedIn, isAdmin, loading, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  // close the drawer on navigation
  useEffect(() => { setOpen(false) }, [pathname])

  // lock page scroll + close on Escape while the drawer is open
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" aria-label="MNEC home" className="shrink-0 text-navy-900">
          <Logo emblem />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center">
            {navLinks.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={desktopLink}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            {loading ? (
              <span className="h-9 w-28 animate-pulse rounded-md bg-navy-100" aria-hidden="true" />
            ) : isLoggedIn ? (
              <>
                {isAdmin && (
                  <Button to="/admin" variant="ghost" size="sm"><ShieldCheck className="size-4" />Admin</Button>
                )}
                <Button to="/dashboard" size="sm"><LayoutDashboard className="size-4" />Dashboard</Button>
                <button
                  type="button"
                  onClick={signOut}
                  className="grid size-9 place-items-center rounded-md text-navy-800 hover:bg-navy-100"
                  aria-label="Log out"
                  title="Log out"
                >
                  <LogOut className="size-[1.05rem]" />
                </button>
              </>
            ) : (
              <Button to="/login" size="sm"><LogIn className="size-4" />Member login</Button>
            )}
          </div>

          <button
            type="button"
            className="grid size-10 place-items-center rounded-md text-navy-900 hover:bg-navy-100 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>
    </header>

    {/* Outside <header>: backdrop-blur there would become the containing block for these fixed layers. */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              className="fixed inset-x-0 bottom-0 top-16 z-40 bg-navy-950/40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              key="panel"
              id="mobile-menu"
              aria-label="Mobile"
              className="fixed bottom-0 right-0 top-16 z-50 w-[min(22rem,88vw)] overflow-y-auto border-l border-line bg-white p-4 shadow-lift lg:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.22, ease: 'easeOut' }}
            >
              <ul className="space-y-0.5">
                {navLinks.map((l) => (
                  <li key={l.to}>
                    <NavLink to={l.to} end={l.end} className={mobileLink}>{l.label}</NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-5 grid gap-2 border-t border-line pt-5">
                {loading ? null : isLoggedIn ? (
                  <>
                    <Button to="/dashboard" className="w-full"><LayoutDashboard className="size-4" />Dashboard</Button>
                    {isAdmin && (
                      <Button to="/admin" variant="outline" className="w-full"><ShieldCheck className="size-4" />Admin</Button>
                    )}
                    <Button variant="ghost" className="w-full" onClick={signOut}><LogOut className="size-4" />Log out</Button>
                  </>
                ) : (
                  <>
                    <Button to="/login" className="w-full"><LogIn className="size-4" />Member login</Button>
                    <Button to="/register" variant="outline" className="w-full">Register with a membership number</Button>
                  </>
                )}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
