import { useCallback, useEffect, useState } from 'react'

/**
 * Run a Supabase query on mount and whenever `deps` change.
 *
 *   const { data, loading, error, refetch } = useQuery(
 *     () => supabase.from('news').select('*').order('published_at', { ascending: false }),
 *     [],
 *   )
 *
 * `queryFn` must return the usual { data, error } object.
 */
export function useQuery(queryFn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState((s) => ({ ...s, loading: true, error: null }))
    Promise.resolve(queryFn())
      .then(({ data, error }) => {
        if (cancelled) return
        setState({ data: error ? null : data, error: error ?? null, loading: false })
      })
      .catch((error) => {
        if (!cancelled) setState({ data: null, error, loading: false })
      })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps])

  const refetch = useCallback(() => setTick((t) => t + 1), [])
  return { ...state, refetch }
}
