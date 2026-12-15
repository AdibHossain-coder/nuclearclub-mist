import { Suspense, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Info, X } from 'lucide-react'
import { isSupabaseConfigured } from '@/lib/supabase'
import Navbar from './Navbar'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'
import Spinner from '@/components/ui/Spinner'

export default function Layout() {
  const { pathname } = useLocation()
  const [hideBanner, setHideBanner] = useState(false)

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-surface px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <ScrollToTop />

      {/* Top Cherenkov-to-Uranium Laser Route Progress Bar */}
      <motion.div
        key={`laser-${pathname}`}
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left' }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-glow-500 via-cyan-200 to-fuel-500 shadow-[0_0_14px_rgba(34,211,238,0.9)]"
      />

      {!isSupabaseConfigured && !hideBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 border-b border-fuel-500/30 bg-fuel-100 px-4 py-2 text-xs text-fuel-700 sm:text-sm"
        >
          <p className="flex items-center gap-2">
            <Info className="size-4 shrink-0" aria-hidden="true" />
            <span>
              Preview mode: showing built-in MNEC starter content. Connect Supabase in <code>.env.local</code> (or Vercel Env Vars) to enable live database &amp; member accounts.
            </span>
          </p>
          <button
            type="button"
            onClick={() => setHideBanner(true)}
            aria-label="Dismiss preview notice"
            className="rounded p-1 hover:bg-black/10"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <Navbar />

      <main id="main" className="flex flex-1 flex-col overflow-x-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            className="flex flex-1 flex-col"
            initial={{ opacity: 0, y: 14, scale: 0.994 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.997 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <Suspense fallback={<div className="grid min-h-[40vh] place-items-center"><Spinner /></div>}>
              <Outlet />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  )
}
