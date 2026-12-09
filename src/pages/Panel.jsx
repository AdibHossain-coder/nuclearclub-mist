import { supabase } from '@/lib/supabase'
import { useQuery } from '@/hooks/useQuery'
import PersonCard from '@/components/panel/PersonCard'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const meta = (p) => [p.designation, p.batch && `Batch ${p.batch}`, p.term].filter(Boolean).join(' · ')

function Section({ title, intro, children }) {
  return (
    <section className="py-10" aria-label={title}>
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

export default function Panel() {
  const query = useQuery(() =>
    supabase.from('panel_members').select('*').order('display_order', { ascending: true }).order('created_at'),
  )

  return (
    <>
      <title>Panel — MNEC</title>
      <PageHeader title="Panel">
        The faculty advisor and executive committee who run MNEC.
      </PageHeader>
      <Container className="divide-y divide-line py-4 sm:py-8">
        <QueryBoundary
          query={query}
          skeleton={<div className="grid gap-5 py-10 md:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}</div>}
          empty={<EmptyState className="my-10" title="The panel has not been published yet">Check back soon.</EmptyState>}
        >
          {(rows) => {
            const advisors = rows.filter((r) => r.section === 'faculty_advisor' && r.is_current)
            const executive = rows.filter((r) => r.section === 'executive' && r.is_current)
            const past = rows.filter((r) => !r.is_current)
            return (
              <>
                {advisors.length > 0 && (
                  <Section title="Faculty advisor" intro="The Department of Nuclear Science and Engineering supervises the club.">
                    <div className="grid gap-5 md:grid-cols-2">
                      {advisors.map((p) => <PersonCard key={p.id} person={p} roleLine={p.role_title} meta={meta(p)} />)}
                    </div>
                  </Section>
                )}
                {executive.length > 0 && (
                  <Section title="Executive committee">
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                      {executive.map((p) => <PersonCard key={p.id} person={p} roleLine={p.role_title} meta={meta(p)} />)}
                    </div>
                  </Section>
                )}
                {past.length > 0 && (
                  <Section title="Past leadership">
                    <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
                      {past.map((p) => (
                        <li key={p.id} className="border-t border-line pt-3">
                          <p className="text-lg font-semibold">{p.full_name ?? 'To be announced'}</p>
                          <p className="text-sm text-muted">{[p.role_title, p.term].filter(Boolean).join(' · ')}</p>
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}
              </>
            )
          }}
        </QueryBoundary>
      </Container>
    </>
  )
}
