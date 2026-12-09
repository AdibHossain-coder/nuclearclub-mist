import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { LABELS } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import ResourceCard from '@/components/resources/ResourceCard'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import { Input } from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import PageHeader from '@/components/ui/PageHeader'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const CATALOGUE = 'id,title,slug,description,category,thumbnail_url,tags,display_order'
const WITH_FILES = `${CATALOGUE},resource_files(id,label,kind,file_path,external_url,display_order)`

const Skeletons = () => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-80" />)}</div>
)

function Catalogue({ isMember }) {
  const [category, setCategory] = useState('all')
  const [text, setText] = useState('')
  const [video, setVideo] = useState(null)

  // Visitors only ever request catalogue columns. File paths and links are fetched for
  // members, and row-level security would return nothing to anyone else anyway.
  const query = useQuery(() =>
    supabase
      .from('resources')
      .select(isMember ? WITH_FILES : CATALOGUE)
      .eq('is_published', true)
      .order('display_order')
      .order('created_at', { ascending: false }),
  )

  const rows = useMemo(() => query.data ?? [], [query.data])
  const options = useMemo(() => {
    const counts = {}
    rows.forEach((r) => { counts[r.category] = (counts[r.category] ?? 0) + 1 })
    return [
      { value: 'all', label: 'All', count: rows.length },
      ...Object.keys(LABELS.resource).filter((c) => counts[c]).map((c) => ({ value: c, label: LABELS.resource[c], count: counts[c] })),
    ]
  }, [rows])

  const filtered = useMemo(() => {
    const needle = text.trim().toLowerCase()
    return rows.filter((r) => {
      if (category !== 'all' && r.category !== category) return false
      if (!needle) return true
      return [r.title, r.description, ...(r.tags ?? [])].some((v) => v?.toLowerCase().includes(needle))
    })
  }, [rows, category, text])

  return (
    <>
      {rows.length > 0 && (
        <div className="grid gap-4">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Search resources"
              placeholder="Search courses, notes and guides"
              className="pl-10"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </form>
          <FilterChips label="Filter resources by type" options={options} value={category} onChange={setCategory} />
        </div>
      )}

      <div className="mt-8" aria-busy={query.loading}>
        <QueryBoundary
          query={query}
          skeleton={<Skeletons />}
          empty={<EmptyState title="No resources published yet">Courses, lecture notes and guides will be listed here.</EmptyState>}
        >
          {() =>
            filtered.length === 0 ? (
              <EmptyState title="Nothing matches that search">Try different words or clear the filter.</EmptyState>
            ) : (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((r) => (
                  <li key={r.id}>
                    <ResourceCard resource={r} isMember={isMember} onPlay={(url, title) => setVideo({ url, title })} />
                  </li>
                ))}
              </ul>
            )
          }
        </QueryBoundary>
      </div>

      <Modal open={Boolean(video)} title={video?.title ?? ''} wide onClose={() => setVideo(null)}>
        {video && (
          <video src={video.url} controls autoPlay className="aspect-video w-full rounded-md bg-navy-950" />
        )}
      </Modal>
    </>
  )
}

export default function Resources() {
  const { isMember, loading } = useAuth()
  return (
    <>
      <title>Resources — MNEC</title>
      <PageHeader title="Resources">
        Courses, lecture notes, simulation guides and publications. Anyone can browse the catalogue; opening the
        files is for MNEC members.
      </PageHeader>
      <Container className="py-10 sm:py-14">
        {/* key remounts the catalogue on login/logout so the right columns are fetched */}
        {loading ? <Skeletons /> : <Catalogue key={isMember ? 'member' : 'visitor'} isMember={isMember} />}
      </Container>
    </>
  )
}
