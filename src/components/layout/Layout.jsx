import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TriangleAlert } from 'lucide-react'
import { isSupabaseConfigured } from '@/lib/supabase'
import Navbar from './Navbar'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'
import Spinner from '@/components/ui/Spinner'

export default function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-white px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <ScrollToTop />

      {!isSupabaseConfigured && (
        <div role="alert" className="flex items-start gap-2 bg-fuel-100 px-4 py-2 text-sm text-fuel-700">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            Supabase is not connected. Copy <code>.env.example</code> to <code>.env.local</code> and set
            VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart <code>npm run dev</code>.
          </p>
        </div>
      )}

      <Navbar />

      {/* One quick fade on route change; no exit animation so navigation never waits. */}
      <motion.main
        id="main"
        key={pathname}
        className="flex-1"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <Suspense fallback={<div className="grid min-h-[40vh] place-items-center"><Spinner /></div>}>
          <Outlet />
        </Suspense>
      </motion.main>

      <Footer />
    </div>
  )
}
