import { createClient } from '@supabase/supabase-js'
import { createFallbackQueryBuilder } from './fallbackData'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** False until .env.local (or Vercel env vars) are filled in. */
export const isSupabaseConfigured = Boolean(
  url &&
  anonKey &&
  !url.includes('YOUR-PROJECT-REF') &&
  !anonKey.includes('YOUR-ANON'),
)

if (!isSupabaseConfigured && import.meta.env.DEV) {
  console.info(
    '[MNEC] Running in preview mode with built-in starter content. Copy .env.example to .env.local to connect live Supabase.',
  )
}

const realClient = createClient(
  isSupabaseConfigured ? url : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? anonKey : 'placeholder-anon-key',
  {
    auth: {
      persistSession: isSupabaseConfigured,
      autoRefreshToken: isSupabaseConfigured,
      detectSessionInUrl: isSupabaseConfigured,
    },
  },
)

// When Supabase is configured, use the real client directly.
// Otherwise, serve public read queries from fallbackData and stub auth calls cleanly without network errors.
export const supabase = isSupabaseConfigured
  ? realClient
  : new Proxy(realClient, {
      get(target, prop) {
        if (prop === 'from') return (table) => createFallbackQueryBuilder(table)
        if (prop === 'auth') {
          return {
            getSession: async () => ({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
            signInWithPassword: async () => ({
              data: null,
              error: { message: 'Supabase is not connected yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.' },
            }),
            signUp: async () => ({
              data: null,
              error: { message: 'Supabase is not connected yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.' },
            }),
            resetPasswordForEmail: async () => ({ data: null, error: null }),
            updateUser: async () => ({
              data: null,
              error: { message: 'Supabase is not connected yet.' },
            }),
            signOut: async () => ({ error: null }),
          }
        }
        return target[prop]
      },
    })
