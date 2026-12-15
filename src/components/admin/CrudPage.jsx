import { useId, useMemo, useRef, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BUCKETS, pathFromPublicUrl, removeFile } from '@/lib/storage'
import { useQuery } from '@/hooks/useQuery'
import AdminPage from '@/components/admin/AdminPage'
import ImageUploader from '@/components/admin/ImageUploader'
import { Table, Td, Th } from '@/components/admin/Table'
import { FormAlert } from '@/components/auth/AuthCard'
import MarkdownEditor from '@/components/articles/MarkdownEditor'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

/*
 * One list + create/edit form + delete flow, described by a config object.
 *
 *  config = {
 *    singular, title, description, table, select?, order?: [{ column, ascending, nullsFirst }],
 *    columns: [{ label, render(row) }],
 *    fields: [{ name, label, type, required?, hint?, maxLength?, options?, wide?, folder?, bucket?,
 *               aspect?, suggest?, min?, max?, default? }],
 *    searchKeys?: [...], defaults?: {…}, toPayload?(payload, values), validate?(values) → { field: msg },
 *    beforeDelete?(row), extra?({ row, refetch }) → node shown when editing, keepOpenAfterCreate?,
 *    header?({ rows, refetch }) → node above the list
 *  }
 *
 * Field types: text, textarea, markdown, url, email, number, date, datetime, tags, select, checkbox, image.
 */

const SHOW = 100

const pad = (n) => String(n).padStart(2, '0')
function toLocalInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export const nowLocalInput = () => toLocalInput(new Date().toISOString())

const parseTags = (text) =>
  [...new Set(text.split(',').map((t) => t.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 30)).filter(Boolean))].slice(0, 12)

function initialValues(config, row) {
  const v = {}
  config.fields.forEach((f) => {
    const fallback = config.defaults?.[f.name] ?? f.default
    const raw = row ? row[f.name] : (typeof fallback === 'function' ? fallback() : fallback)
    switch (f.type) {
      case 'checkbox': v[f.name] = Boolean(raw); break
      case 'tags': v[f.name] = Array.isArray(raw) ? raw.join(', ') : (raw ?? ''); break
      case 'datetime': v[f.name] = toLocalInput(raw) || (typeof raw === 'string' && raw.length === 16 ? raw : ''); break
      case 'image':
        v[f.name] = raw ?? null
        if (f.pathField) v[f.pathField] = row?.[f.pathField] ?? null
        break
      case 'select': v[f.name] = raw ?? f.options?.[0]?.value ?? ''; break
      default: v[f.name] = raw == null ? '' : String(raw)
    }
  })
  return v
}

function toPayload(config, values) {
  const out = {}
  config.fields.forEach((f) => {
    const raw = values[f.name]
    switch (f.type) {
      case 'checkbox': out[f.name] = Boolean(raw); break
      case 'tags': out[f.name] = parseTags(raw); break
      case 'number': out[f.name] = String(raw).trim() === '' ? null : Number(raw); break
      case 'datetime': out[f.name] = raw ? new Date(raw).toISOString() : null; break
      case 'image': out[f.name] = raw || null; if (f.pathField && f.pathField in values) out[f.pathField] = values[f.pathField]; break
      case 'select': out[f.name] = raw; break
      default: out[f.name] = String(raw ?? '').trim() === '' ? null : String(raw).trim()
    }
  })
  return config.toPayload ? config.toPayload(out, values) : out
}

function validateValues(config, values) {
  const errors = {}
  config.fields.forEach((f) => {
    const raw = values[f.name]
    const text = typeof raw === 'string' ? raw.trim() : raw
    const empty = f.type === 'checkbox' ? false : text == null || text === ''
    if (f.required && empty) { errors[f.name] = `${f.label} is required.`; return }
    if (empty) return
    if (f.maxLength && String(text).length > f.maxLength) errors[f.name] = `Keep ${f.label.toLowerCase()} under ${f.maxLength} characters.`
    if (f.type === 'url' && !/^https?:\/\/\S+$/i.test(text)) errors[f.name] = 'Enter a full link starting with https://'
    if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(text)) errors[f.name] = 'Enter a valid email address.'
    if (f.type === 'number') {
      const n = Number(text)
      if (!Number.isInteger(n)) errors[f.name] = 'Enter a whole number.'
      else if ((f.min != null && n < f.min) || (f.max != null && n > f.max)) errors[f.name] = `Enter a number between ${f.min ?? '…'} and ${f.max ?? '…'}.`
    }
  })
  return { ...errors, ...(config.validate?.(values) ?? {}) }
}

function FieldControl({ f, values, setValue, error, track, suggestions }) {
  const listId = useId()
  const value = values[f.name]

  if (f.type === 'checkbox') {
    return <Checkbox label={f.label} hint={f.hint} checked={value} onChange={(e) => setValue(f.name, e.target.checked)} className={f.wide ? 'sm:col-span-2' : ''} />
  }
  const cls = f.wide || ['textarea', 'markdown', 'image'].includes(f.type) ? 'sm:col-span-2' : ''

  if (f.type === 'image') {
    return (
      <div className={cls}>
        <p className="mb-1.5 text-sm font-medium">{f.label}{!f.required && <span className="font-normal text-muted"> (optional)</span>}</p>
        <div className="max-w-md">
          <ImageUploader
            value={value}
            folder={f.folder}
            bucket={f.bucket}
            aspect={f.aspect}
            label={f.imageLabel ?? 'image'}
            maxMB={f.maxMB}
            onUploaded={track}
            onChange={(url, path) => { setValue(f.name, url); if (f.pathField) setValue(f.pathField, path) }}
          />
        </div>
        {error && <p role="alert" className="mt-1.5 text-sm text-danger-700">{error}</p>}
      </div>
    )
  }

  return (
    <Field label={f.label} hint={f.hint} error={error} className={cls}>
      {(p) => {
        const common = { ...p, value, onChange: (e) => setValue(f.name, e.target.value) }
        switch (f.type) {
          case 'textarea': return <Textarea {...common} maxLength={f.maxLength} className="min-h-24" />
          case 'markdown':
            return <MarkdownEditor id={p.id} describedBy={p['aria-describedby']} invalid={p['aria-invalid']} value={value} onChange={(v) => setValue(f.name, v)} minHeight="min-h-[16rem]" />
          case 'select':
            return <Select {...common}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>
          case 'number': return <Input {...common} inputMode="numeric" />
          case 'date': return <Input {...common} type="date" />
          case 'datetime': return <Input {...common} type="datetime-local" />
          case 'url': return <Input {...common} type="url" placeholder="https://" />
          case 'email': return <Input {...common} type="email" />
          default:
            return (
              <>
                <Input {...common} maxLength={f.maxLength} list={f.suggest ? listId : undefined} autoComplete="off" />
                {f.suggest && <datalist id={listId}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
              </>
            )
        }
      }}
    </Field>
  )
}

function RecordForm({ config, row, rows, onSaved, onCancel, track }) {
  const [values, setValues] = useState(() => initialValues(config, row))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  const setValue = (name, v) => {
    setValues((x) => ({ ...x, [name]: v }))
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e))
  }
  const suggestionsFor = (name) => [...new Set(rows.map((r) => r[name]).filter(Boolean))].sort()

  async function submit(e) {
    e.preventDefault()
    setFormError('')
    const found = validateValues(config, values)
    setErrors(found)
    if (Object.values(found).some(Boolean)) {
      requestAnimationFrame(() => document.querySelector('[role=dialog] [aria-invalid="true"]')?.focus())
      return
    }
    setBusy(true)
    const payload = toPayload(config, values)
    const q = row ? supabase.from(config.table).update(payload).eq('id', row.id) : supabase.from(config.table).insert(payload)
    const { data, error } = await q.select().single()
    setBusy(false)
    if (error) {
      setFormError(error.code === '23505' ? 'Something with the same unique value already exists.' : 'We could not save that. Check your connection and try again.')
      return
    }
    await onSaved(data, values)
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2"><FormAlert>{formError}</FormAlert></div>
      {config.fields.map((f) => (
        <FieldControl
          key={f.name}
          f={f}
          values={values}
          setValue={setValue}
          error={errors[f.name]}
          track={track}
          suggestions={f.suggest ? suggestionsFor(f.name) : []}
        />
      ))}
      <div className="flex justify-end gap-3 sm:col-span-2">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>{row ? 'Close' : 'Cancel'}</Button>
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : row ? 'Save changes' : `Create ${config.singular}`}</Button>
      </div>
    </form>
  )
}

export default function CrudPage({ config }) {
  const [text, setText] = useState('')
  const [limit, setLimit] = useState(SHOW)
  const [editing, setEditing] = useState(null) // { row } where row is null for "new"
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [flash, setFlash] = useState('')
  const uploaded = useRef([]) // images uploaded in the open form: { bucket, path, url }

  const imageFields = config.fields.filter((f) => f.type === 'image')
  const bucketOf = (f) => f.bucket ?? BUCKETS.media

  const query = useQuery(() => {
    let q = supabase.from(config.table).select(config.select ?? '*')
    ;(config.order ?? [{ column: 'created_at', ascending: false }]).forEach((o) => {
      q = q.order(o.column, { ascending: o.ascending ?? true, nullsFirst: o.nullsFirst })
    })
    return q.limit(1000)
  })

  const rows = useMemo(() => query.data ?? [], [query.data])
  const filtered = useMemo(() => {
    const needle = text.trim().toLowerCase()
    if (!needle || !config.searchKeys) return rows
    return rows.filter((r) => config.searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(needle)))
  }, [rows, text, config.searchKeys])

  const safeRemove = async (bucket, url, explicitPath = null) => {
    try { await removeFile(bucket, explicitPath || pathFromPublicUrl(bucket, url)) } catch { /* a leftover file is harmless */ }
  }

  /** Delete uploads from this form session that the saved record does not use. */
  async function cleanupUploads(keepUrls) {
    const entries = uploaded.current
    uploaded.current = []
    await Promise.all(entries.filter((e) => !keepUrls.includes(e.url)).map((e) => safeRemove(e.bucket, e.url)))
  }

  async function closeForm() {
    const row = editing?.row
    await cleanupUploads(row ? imageFields.map((f) => row[f.name]).filter(Boolean) : [])
    setEditing(null)
  }

  async function onSaved(saved, values) {
    const row = editing.row
    const finalUrls = imageFields.map((f) => saved[f.name]).filter(Boolean)
    await cleanupUploads(finalUrls)
    // images that were replaced or removed are no longer used
    if (row) {
      await Promise.all(
        imageFields.map((f) =>
          row[f.name] && row[f.name] !== values[f.name]
            ? safeRemove(bucketOf(f), row[f.name], f.pathField ? row[f.pathField] : null)
            : null,
        ),
      )
    }
    query.refetch()
    setFlash(`${config.singular[0].toUpperCase()}${config.singular.slice(1)} ${row ? 'updated' : 'created'}.`)
    if (!row && config.keepOpenAfterCreate) setEditing({ row: saved })
    else setEditing(null)
  }

  async function confirmDelete() {
    setDeleting(true)
    setDeleteError('')
    try {
      await config.beforeDelete?.(toDelete)
      const { error } = await supabase.from(config.table).delete().eq('id', toDelete.id)
      if (error) throw error
      await Promise.all(
        imageFields.map((f) =>
          toDelete[f.name] ? safeRemove(bucketOf(f), toDelete[f.name], f.pathField ? toDelete[f.pathField] : null) : null,
        ),
      )
      setToDelete(null)
      setFlash(`${config.singular[0].toUpperCase()}${config.singular.slice(1)} deleted.`)
      query.refetch()
    } catch {
      setDeleteError('Could not delete it. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  const row = editing?.row

  return (
    <AdminPage
      title={config.title}
      description={config.description}
      actions={<Button onClick={() => { setFlash(''); setEditing({ row: null }) }}><Plus className="size-4" aria-hidden="true" />New {config.singular}</Button>}
    >
      {flash && <div className="mb-6"><FormAlert tone="ok">{flash}</FormAlert></div>}
      {config.header?.({ rows, refetch: query.refetch })}

      <div aria-busy={query.loading}>
        <QueryBoundary
          query={query}
          skeleton={<Skeleton className="h-64" />}
          empty={
            <EmptyState title={`No ${config.plural ?? `${config.singular}s`} yet`} action={<Button onClick={() => setEditing({ row: null })}><Plus className="size-4" aria-hidden="true" />New {config.singular}</Button>}>
              {config.emptyHint}
            </EmptyState>
          }
        >
          {() => (
            <>
              {config.searchKeys && (
                <div className="relative mb-4 w-full max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                  <Input type="search" aria-label={`Search ${config.title.toLowerCase()}`} placeholder="Search" className="pl-10" value={text} onChange={(e) => { setText(e.target.value); setLimit(SHOW) }} />
                </div>
              )}
              {filtered.length === 0 ? (
                <EmptyState title="Nothing matches that search" />
              ) : (
                <>
                  <Table caption={config.title}>
                    <thead>
                      <tr>
                        {config.columns.map((c) => <Th key={c.label}>{c.label}</Th>)}
                        <Th><span className="sr-only">Actions</span></Th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.slice(0, limit).map((r) => (
                        <tr key={r.id}>
                          {config.columns.map((c) => <Td key={c.label} className="last-of-type:text-left">{c.render(r)}</Td>)}
                          <Td className="whitespace-nowrap">
                            <Button size="sm" variant="outline" onClick={() => { setFlash(''); setEditing({ row: r }) }} aria-label={`Edit ${config.rowLabel?.(r) ?? config.singular}`}>
                              <Pencil className="size-4" aria-hidden="true" />Edit
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => { setDeleteError(''); setToDelete(r) }} aria-label={`Delete ${config.rowLabel?.(r) ?? config.singular}`}>
                              <Trash2 className="size-4" aria-hidden="true" />
                            </Button>
                          </Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  {filtered.length > limit && (
                    <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted">
                      Showing {limit} of {filtered.length}
                      <Button size="sm" variant="outline" onClick={() => setLimit((l) => l + SHOW)}>Show more</Button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </QueryBoundary>
      </div>

      <Modal open={Boolean(editing)} wide title={row ? `Edit ${config.singular}` : `New ${config.singular}`} onClose={closeForm}>
        {editing && (
          <>
            <RecordForm
              key={row?.id ?? 'new'}
              config={config}
              row={row}
              rows={rows}
              onSaved={onSaved}
              onCancel={closeForm}
              track={(u) => uploaded.current.push(u)}
            />
            {row && config.extra?.({ row, refetch: query.refetch })}
          </>
        )}
      </Modal>

      <Modal open={Boolean(toDelete)} title={`Delete this ${config.singular}?`} onClose={() => !deleting && setToDelete(null)}>
        <p className="text-muted">
          <strong className="text-navy-900">{toDelete && (config.rowLabel?.(toDelete) ?? '')}</strong> will be permanently deleted{config.deleteNote ? `. ${config.deleteNote}` : '.'} This cannot be undone.
        </p>
        {deleteError && <p role="alert" className="mt-3 text-sm text-danger-700">{deleteError}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setToDelete(null)} disabled={deleting}>Keep it</Button>
          <Button variant="danger" onClick={confirmDelete} disabled={deleting}>{deleting ? 'Deleting…' : `Delete ${config.singular}`}</Button>
        </div>
      </Modal>
    </AdminPage>
  )
}
