import { useMemo, useRef, useState } from 'react'
import { Download, Plus, Search, Trash2, Upload, WandSparkles } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { csvPairsToText, downloadCsv, generateRange, parsePairs } from '@/lib/memberships'
import { formatDate } from '@/lib/format'
import { useQuery } from '@/hooks/useQuery'
import AdminPage from '@/components/admin/AdminPage'
import { Table, Td, Th } from '@/components/admin/Table'
import { FormAlert } from '@/components/auth/AuthCard'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import { Field, Input, Select, Textarea } from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const SHOW = 100
const memberOf = (r) => (Array.isArray(r.profiles) ? r.profiles[0] : r.profiles)

function AddNumbers({ onAdded }) {
  const [text, setText] = useState('')
  const [role, setRole] = useState('member')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [showRange, setShowRange] = useState(false)
  const [range, setRange] = useState({ prefix: `MNEC-${new Date().getFullYear()}-`, start: '1', end: '50', pad: '3' })
  const file = useRef(null)

  const parsed = useMemo(() => parsePairs(text), [text])

  async function onCsv(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (f.size > 1024 * 1024) return setResult({ tone: 'danger', message: 'That file is larger than 1 MB.' })
    const imported = await csvPairsToText(await f.text())
    setText((t) => (t.trim() ? `${t.trim()}\n${imported}` : imported))
    setResult(null)
    return undefined
  }

  function fillRange() {
    const list = generateRange({ ...range, pad: Number(range.pad) })
    if (!list.length) return setResult({ tone: 'danger', message: 'Check the range: it needs a prefix and a start number that is not larger than the end.' })
    const lines = list.map((num) => `${num}, `)
    setText((t) => (t.trim() ? `${t.trim()}\n${lines.join('\n')}` : lines.join('\n')))
    setResult(null)
    setShowRange(false)
    return undefined
  }

  async function submit(e) {
    e.preventDefault()
    if (!parsed.valid.length) return
    setBusy(true)
    setResult(null)
    const { data, error } = await supabase.rpc('admin_add_membership_pairs', {
      p_entries: parsed.valid,
      p_role: role,
    })
    setBusy(false)
    if (error) return setResult({ tone: 'danger', message: 'Could not add the pairs. Check that each student ID is unique and try again.' })
    const row = Array.isArray(data) ? data[0] : data
    setResult({
      tone: 'ok',
      message: `Added ${row.inserted} new assignment${row.inserted === 1 ? '' : 's'}${row.skipped ? `; ${row.skipped} skipped (duplicate number or student ID)` : ''}.`,
    })
    setText('')
    onAdded()
    return undefined
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-line bg-white p-5 sm:p-6">
      <h2 className="text-xl">Assign membership numbers to student IDs</h2>
      <p className="mt-1 text-sm text-muted">
        Enter one assignment per line as <span className="font-mono">MEMBERSHIP_ID, STUDENT_ID</span>. A student can only register when their student ID matches the number assigned to it.
      </p>

      <div className="mt-4 grid gap-4">
        <Field label="Membership ID & Student ID pairs">
          {(p) => (
            <Textarea
              {...p}
              spellCheck={false}
              className="min-h-32 font-mono text-sm uppercase"
              placeholder={'MNEC-2026-001, 2218015\nMNEC-2026-002, 2218019'}
              value={text}
              onChange={(e) => { setText(e.target.value); setResult(null) }}
            />
          )}
        </Field>

        {text.trim() && (
          <p className="text-sm" aria-live="polite">
            <strong>{parsed.valid.length}</strong> pair{parsed.valid.length === 1 ? '' : 's'} ready
            {parsed.duplicates > 0 && <span className="text-muted"> · {parsed.duplicates} duplicate in your list</span>}
            {parsed.invalid.length > 0 && (
              <span className="text-danger-700"> · {parsed.invalid.length} invalid line(s) ignored: <span className="font-mono">{parsed.invalid.slice(0, 3).join(' | ')}{parsed.invalid.length > 3 ? '…' : ''}</span></span>
            )}
          </p>
        )}

        {showRange && (
          <fieldset className="grid gap-3 rounded-md bg-navy-100/50 p-4 sm:grid-cols-4">
            <legend className="px-1 text-sm font-medium">Generate number templates</legend>
            <Field label="Prefix" className="sm:col-span-2">{(p) => <Input {...p} className="font-mono" value={range.prefix} onChange={(e) => setRange({ ...range, prefix: e.target.value.toUpperCase() })} />}</Field>
            <Field label="From">{(p) => <Input {...p} inputMode="numeric" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} />}</Field>
            <Field label="To">{(p) => <Input {...p} inputMode="numeric" value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} />}</Field>
            <div className="flex items-center gap-3 sm:col-span-4">
              <Button size="sm" variant="outline" onClick={fillRange}>Add templates to list</Button>
              <p className="text-sm text-muted">Adds each number followed by a comma so you can paste the student ID after it.</p>
            </div>
          </fieldset>
        )}

        <div className="flex flex-wrap items-end gap-3">
          <Field label="Role for these numbers" className="w-48">
            {(p) => (
              <Select {...p} value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </Select>
            )}
          </Field>
          <Button variant="outline" onClick={() => file.current?.click()}><Upload className="size-4" aria-hidden="true" />Upload CSV</Button>
          <Button variant="outline" onClick={() => setShowRange((v) => !v)} aria-expanded={showRange}><WandSparkles className="size-4" aria-hidden="true" />Generate range</Button>
          <input ref={file} type="file" accept=".csv,text/csv,text/plain" className="sr-only" tabIndex={-1} onChange={onCsv} />
        </div>

        {role === 'admin' && (
          <FormAlert>Whoever registers with an admin number gets full admin access. Keep these numbers private.</FormAlert>
        )}
        {result && <FormAlert tone={result.tone}>{result.message}</FormAlert>}

        <div>
          <Button type="submit" disabled={busy || parsed.valid.length === 0}>
            <Plus className="size-4" aria-hidden="true" />
            {busy ? 'Adding…' : `Add ${parsed.valid.length || ''} assignment${parsed.valid.length === 1 ? '' : 's'}`.replace('  ', ' ')}
          </Button>
        </div>
      </div>
    </form>
  )
}

export default function Memberships() {
  const [filter, setFilter] = useState('all')
  const [text, setText] = useState('')
  const [limit, setLimit] = useState(SHOW)
  const [target, setTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  const query = useQuery(() =>
    supabase
      .from('valid_memberships')
      .select('membership_number,student_id,is_claimed,assigned_role,claimed_at,created_at,profiles(full_name,batch,email)')
      .order('created_at', { ascending: false })
      .order('membership_number')
      .limit(2000),
  )

  const rows = useMemo(() => query.data ?? [], [query.data])
  const counts = useMemo(
    () => ({ all: rows.length, free: rows.filter((r) => !r.is_claimed).length, claimed: rows.filter((r) => r.is_claimed).length }),
    [rows],
  )
  const filtered = useMemo(() => {
    const needle = text.trim().toLowerCase()
    return rows.filter((r) => {
      if (filter === 'free' && r.is_claimed) return false
      if (filter === 'claimed' && !r.is_claimed) return false
      if (!needle) return true
      const m = memberOf(r)
      return [r.membership_number, r.student_id, m?.full_name, m?.email].some((v) => v?.toLowerCase().includes(needle))
    })
  }, [rows, filter, text])

  async function confirm() {
    setBusy(true)
    setActionError('')
    const { kind, row } = target
    const { error } = kind === 'release'
      ? await supabase.rpc('admin_release_membership', { p_number: row.membership_number })
      : await supabase.from('valid_memberships').delete().eq('membership_number', row.membership_number)
    setBusy(false)
    if (error) return setActionError(kind === 'release' && /yourself|own/i.test(error.message) ? 'You cannot release your own membership number.' : 'That did not work. Please try again.')
    setTarget(null)
    query.refetch()
    return undefined
  }

  const exportCsv = () =>
    downloadCsv('mnec-membership-numbers.csv', rows.map((r) => {
      const m = memberOf(r)
      return {
        membership_number: r.membership_number,
        student_id: r.student_id ?? '',
        role: r.assigned_role,
        status: r.is_claimed ? 'claimed' : 'available',
        member: m?.full_name ?? '',
        batch: m?.batch ?? '',
        claimed_at: r.claimed_at ?? '',
      }
    }))

  return (
    <AdminPage
      title="Membership numbers"
      description="Pre-assigned membership numbers and student IDs. A person can only register when their student ID matches the number assigned to it."
      actions={rows.length > 0 && <Button variant="outline" onClick={exportCsv}><Download className="size-4" aria-hidden="true" />Export CSV</Button>}
    >
      <AddNumbers onAdded={query.refetch} />

      <h2 className="mt-12 text-xl">All numbers</h2>
      <div className="mt-4" aria-busy={query.loading}>
        <QueryBoundary
          query={query}
          skeleton={<Skeleton className="h-64" />}
          empty={<EmptyState title="No membership numbers yet">Add membership number and student ID pairs above so approved students can register.</EmptyState>}
        >
          {() => (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <FilterChips
                  label="Filter by status"
                  value={filter}
                  onChange={(v) => { setFilter(v); setLimit(SHOW) }}
                  options={[
                    { value: 'all', label: 'All', count: counts.all },
                    { value: 'free', label: 'Available', count: counts.free },
                    { value: 'claimed', label: 'Claimed', count: counts.claimed },
                  ]}
                />
                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                  <Input type="search" aria-label="Search numbers, student IDs or members" placeholder="Search number, student ID, name" className="pl-10" value={text} onChange={(e) => { setText(e.target.value); setLimit(SHOW) }} />
                </div>
              </div>

              {filtered.length === 0 ? (
                <EmptyState className="mt-6" title="No numbers match" />
              ) : (
                <div className="mt-5">
                  <Table caption="Membership numbers">
                    <thead>
                      <tr>
                        <Th>Number</Th>
                        <Th>Student ID</Th>
                        <Th>Role</Th>
                        <Th>Status</Th>
                        <Th>Member</Th>
                        <Th>Claimed</Th>
                        <Th><span className="sr-only">Actions</span></Th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.slice(0, limit).map((r) => {
                        const m = memberOf(r)
                        return (
                          <tr key={r.membership_number}>
                            <Td className="font-mono">{r.membership_number}</Td>
                            <Td className="font-mono">{r.student_id || '—'}</Td>
                            <Td>{r.assigned_role === 'admin' ? <Badge tone="dark">Admin</Badge> : <span className="text-muted">Member</span>}</Td>
                            <Td>{r.is_claimed ? <Badge tone="ok">Claimed</Badge> : <Badge tone="neutral">Available</Badge>}</Td>
                            <Td>{m ? <><span className="font-medium">{m.full_name}</span><span className="block text-muted">Batch {m.batch} · {m.email}</span></> : <span className="text-muted">—</span>}</Td>
                            <Td className="whitespace-nowrap text-muted">{formatDate(r.claimed_at) || '—'}</Td>
                            <Td>
                              {r.is_claimed ? (
                                <Button size="sm" variant="outline" onClick={() => { setActionError(''); setTarget({ kind: 'release', row: r }) }}>Release…</Button>
                              ) : (
                                <Button size="sm" variant="ghost" onClick={() => { setActionError(''); setTarget({ kind: 'remove', row: r }) }} aria-label={`Remove ${r.membership_number}`}>
                                  <Trash2 className="size-4" aria-hidden="true" />Remove
                                </Button>
                              )}
                            </Td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </Table>
                  {filtered.length > limit && (
                    <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted">
                      Showing {limit} of {filtered.length}
                      <Button size="sm" variant="outline" onClick={() => setLimit((l) => l + SHOW)}>Show more</Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </QueryBoundary>
      </div>

      <Modal
        open={Boolean(target)}
        title={target?.kind === 'release' ? 'Release this membership number?' : 'Remove this number?'}
        onClose={() => !busy && setTarget(null)}
      >
        {target?.kind === 'release' ? (
          <div className="space-y-3 text-muted">
            <p><span className="font-mono font-semibold text-navy-900">{target.row.membership_number}</span> is claimed by <strong className="text-navy-900">{memberOf(target.row)?.full_name ?? 'a member'}</strong>.</p>
            <p>Releasing it makes the number available again <strong className="text-danger-700">and permanently deletes that member's account, articles, comments and reactions.</strong> Use it when someone registered with a number that is not theirs.</p>
          </div>
        ) : (
          <p className="text-muted"><span className="font-mono font-semibold text-navy-900">{target?.row.membership_number}</span> will be removed from the list, and nobody will be able to register with it.</p>
        )}
        {actionError && <p role="alert" className="mt-3 text-sm text-danger-700">{actionError}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setTarget(null)} disabled={busy}>Cancel</Button>
          <Button variant="danger" onClick={confirm} disabled={busy}>{busy ? 'Working…' : target?.kind === 'release' ? 'Release and delete account' : 'Remove number'}</Button>
        </div>
      </Modal>
    </AdminPage>
  )
}
