import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutDashboard, LogIn, LogOut, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react'
import { navLinks } from '@/lib/club'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import Button from '@/components/ui/Button'
import Logo from './Logo'

const mobileLink = ({ isActive }) =>
  cn(
    'flex items-center justify-between rounded-md px-3 py-3 text-base font-medium transition-all duration-200',
    isActive
      ? 'bg-glow-100 text-glow-700 translate-x-1 border border-glow-500/30'
      : 'text-navy-900 hover:bg-navy-100 hover:translate-x-1',
  )

export default function Navbar() {
  const { isLoggedIn, isAdmin, loading, signOut } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  // Measured positions for 60fps spring-gliding active & hover tab indicators
  const navListRef = useRef(null)
  const tabRefs = useRef({})
  const [activeBox, setActiveBox] = useState(null)
  const [hoverBox, setHoverBox] = useState(null)

  const activePath =
    navLinks.find((l) => (l.end ? pathname === l.to : pathname === l.to || pathname.startsWith(`${l.to}/`)))
      ?.to ?? null

  const syncActiveBox = useCallback(() => {
    const el = activePath ? tabRefs.current[activePath] : null
    if (!el || !navListRef.current) {
      setActiveBox(null)
      return
    }
    setActiveBox({
      left: el.offsetLeft,
      width: el.offsetWidth,
      height: el.offsetHeight,
      top: el.offsetTop,
    })
  }, [activePath])

  useEffect(() => {
    syncActiveBox()
    window.addEventListener('resize', syncActiveBox)
    return () => window.removeEventListener('resize', syncActiveBox)
  }, [syncActiveBox, pathname])

  function onTabEnter(to) {
    const el = tabRefs.current[to]
    if (!el) return
    setHoverBox({
      left: el.offsetLeft,
      width: el.offsetWidth,
      height: el.offsetHeight,
      top: el.offsetTop,
    })
  }

  // close the drawer on navigation
  useEffect(() => {
    setOpen(false)
  }, [pathname])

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
      <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-xl transition-colors duration-300">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" aria-label="MNEC home" className="shrink-0 text-navy-900 transition-transform duration-200 hover:scale-[1.01]">
            <Logo emblem />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul
              ref={navListRef}
              onMouseLeave={() => setHoverBox(null)}
              className="relative flex items-center gap-0.5 py-1"
            >
              {/* Magnetic Hover Preview Pill */}
              <AnimatePresence>
                {hoverBox && (
                  <motion.li
                    key="nav-hover-pill"
                    aria-hidden="true"
                    initial={{ opacity: 0, x: hoverBox.left, width: hoverBox.width }}
                    animate={{
                      opacity: 1,
                      x: hoverBox.left,
                      width: hoverBox.width,
                      height: hoverBox.height,
                      top: hoverBox.top,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 430, damping: 32, mass: 0.6 }}
                    className="pointer-events-none absolute left-0 list-none rounded-md bg-glow-500/10"
                  />
                )}
              </AnimatePresence>

              {/* Active Tab Gliding Cherenkov Pill */}
              {activeBox && (
                <motion.li
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    x: activeBox.left,
                    width: activeBox.width,
                    height: activeBox.height,
                    top: activeBox.top,
                  }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.7 }}
                  className="pointer-events-none absolute left-0 list-none rounded-md border border-glow-500/40 bg-glow-500/15 shadow-[0_0_20px_-4px_rgba(25,181,216,0.45)]"
                >
                  <span className="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-glow-500 to-transparent" />
                </motion.li>
              )}

              {navLinks.map((l) => {
                const isActive = activePath === l.to
                return (
                  <li
                    key={l.to}
                    ref={(el) => {
                      tabRefs.current[l.to] = el
                    }}
                    className="relative z-10"
                  >
                    <NavLink
                      to={l.to}
                      end={l.end}
                      onMouseEnter={() => onTabEnter(l.to)}
                      className={cn(
                        'relative block rounded-md px-2.5 py-1.5 text-[0.8125rem] font-medium transition-colors duration-200 xl:px-3.5 xl:text-sm',
                        isActive ? 'font-semibold text-glow-700' : 'text-navy-800/85 hover:text-navy-950',
                      )}
                    >
                      {l.label}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to reactor dark mode'}
              title={isDark ? 'Switch to Cleanroom Light Mode' : 'Switch to Reactor Dark Mode'}
              className="grid size-9 place-items-center rounded-md border border-line bg-surface text-navy-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-glow-500/60 hover:text-glow-700"
            >
              {isDark ? <Sun className="size-4 text-fuel-500" /> : <Moon className="size-4" />}
            </button>

            <div className="hidden items-center gap-2 lg:flex">
              {loading ? (
                <span className="h-9 w-28 animate-pulse rounded-md bg-navy-100" aria-hidden="true" />
              ) : isLoggedIn ? (
                <>
                  {isAdmin && (
                    <Button to="/admin" variant="ghost" size="sm">
                      <ShieldCheck className="size-4" />
                      Admin
                    </Button>
                  )}
                  <Button to="/dashboard" size="sm">
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </Button>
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
                <Button to="/login" size="sm">
                  <LogIn className="size-4" />
                  Member login
                </Button>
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

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              className="fixed inset-x-0 bottom-0 top-16 z-40 bg-navy-950/60 backdrop-blur-xs lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              key="panel"
              id="mobile-menu"
              aria-label="Mobile"
              className="fixed bottom-0 right-0 top-16 z-50 w-[min(22rem,88vw)] overflow-y-auto border-l border-line bg-surface p-4 shadow-lift lg:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            >
              <ul className="space-y-1">
                {navLinks.map((l) => (
                  <li key={l.to}>
                    <NavLink to={l.to} end={l.end} className={mobileLink}>
                      {l.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-5 grid gap-2 border-t border-line pt-5">
                {loading ? null : isLoggedIn ? (
                  <>
                    <Button to="/dashboard" className="w-full">
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Button>
                    {isAdmin && (
                      <Button to="/admin" variant="outline" className="w-full">
                        <ShieldCheck className="size-4" />
                        Admin
                      </Button>
                    )}
                    <Button variant="ghost" className="w-full" onClick={signOut}>
                      <LogOut className="size-4" />
                      Log out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button to="/login" className="w-full">
                      <LogIn className="size-4" />
                      Member login
                    </Button>
                    <Button to="/register" variant="outline" className="w-full">
                      Apply for membership
                    </Button>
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
