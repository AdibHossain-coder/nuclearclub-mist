import Button from './Button'

function ErrorNotice({ onRetry }) {
  return (
    <div role="alert" className="rounded-lg border border-danger-700/25 bg-danger-100 px-5 py-4 text-danger-700">
      <p className="font-medium">We couldn't load this section.</p>
      <p className="mt-1 text-sm">Check your connection and try again.</p>
      {onRetry && <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>Try again</Button>}
    </div>
  )
}

/**
 * Handles the three states every list has.
 *
 *   const q = useQuery(() => supabase.from('news').select('*'))
 *   <QueryBoundary query={q} skeleton={<…/>} empty={<EmptyState …/>}>
 *     {(rows) => rows.map(…)}
 *   </QueryBoundary>
 */
export default function QueryBoundary({ query, skeleton, empty, children }) {
  // keep showing previous rows while a refetch (filter change, "load more") is in flight
  if (query.loading && !query.data) return skeleton ?? null
  if (query.error) return <ErrorNotice onRetry={query.refetch} />
  if (!query.data || (Array.isArray(query.data) && query.data.length === 0)) return empty ?? null
  return children(query.data)
}
