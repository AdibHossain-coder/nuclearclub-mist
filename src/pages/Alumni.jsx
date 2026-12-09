import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { club } from '@/lib/club'
import { useQuery } from '@/hooks/useQuery'
import PersonCard from '@/components/panel/PersonCard'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import { Input, Select } from '@/components/ui/Input'
import PageHeader from '@/components/ui/PageHeader'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const roleLine = (a) => [a.job_title, a.affiliation].filter(Boolean).join(', ')
const meta = (a) => [a.batch && `Batch ${a.batch}`, a.club_role && `MNEC: ${a.club_role}`].filter(Boolean).join(' · ')

export default function Alumni() {
  const [text, setText] = useState('')
  const [batch, setBatch] = useState('all')
  const query = useQuery(() =>
    supabase.from('alumni').select('*').eq('is_published', true).order('display_order').order('full_name'),
  )

  const batches = useMemo(
    () => [...new Set((query.data ?? []).map((a) => a.batch).filter(Boolean))].sort(),
    [query.data],
  )

  const filtered = useMemo(() => {
    const needle = text.trim().toLowerCase()
    return (query.data ?? []).filter((a) => {
      if (batch !== 'all' && a.batch !== batch) return false
      if (!needle) return true
      return [a.full_name, a.job_title, a.affiliation].some((v) => v?.toLowerCase().includes(needle))
    })
  }, [query.data, text, batch])

  return (
    <>
      <title>Alumni — MNEC</title>
      <PageHeader title="Alumni">
        Notable MNEC alumni and where their work has taken them.
      </PageHeader>
      <Container className="py-10 sm:py-14">
        {query.data?.length > 0 && (
          <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-3 sm:grid-cols-[1fr_14rem]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Search alumni by name, role or organisation"
                placeholder="Search by name, role or organisation"
                className="pl-10"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
            <Select aria-label="Filter by batch" value={batch} onChange={(e) => setBatch(e.target.value)}>
              <option value="all">All batches</option>
              {batches.map((b) => <option key={b} value={b}>Batch {b}</option>)}
            </Select>
          </form>
        )}

        <div className="mt-8" aria-busy={query.loading}>
          <QueryBoundary
            query={query}
            skeleton={<div className="grid gap-5 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36" />)}</div>}
            empty={
              <EmptyState title="The alumni directory is being compiled">
                Are you an MNEC alumnus? Write to {club.email} and we'll add you.
              </EmptyState>
            }
          >
            {() =>
              filtered.length === 0 ? (
                <EmptyState title="No alumni match that search">Try a different name or clear the batch filter.</EmptyState>
              ) : (
                <>
                  <p className="mb-4 text-sm text-muted" aria-live="polite">{filtered.length} alumni</p>
                  <div className="grid gap-5 md:grid-cols-2">
                    {filtered.map((a) => (
                      <PersonCard key={a.id} person={a} roleLine={roleLine(a)} meta={meta(a)} />
                    ))}
                  </div>
                </>
              )
            }
          </QueryBoundary>
        </div>
      </Container>
    </>
  )
}
