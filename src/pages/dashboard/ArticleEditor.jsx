import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ImagePlus, Info, LoaderCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BUCKETS, pathFromPublicUrl, removeFile, uploadFile, validateImage } from '@/lib/storage'
import { LABELS } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { FormAlert } from '@/components/auth/AuthCard'
import MarkdownEditor from '@/components/articles/MarkdownEditor'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import { Field, Input, Select, Textarea } from '@/components/ui/Input'
import Skeleton from '@/components/ui/Skeleton'

const BLANK = { title: '', category: 'explainer', tags: '', excerpt: '', body: '', cover: null }
const MIN_BODY = 50

const parseTags = (text) =>
  [...new Set(text.split(',').map((t) => t.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 30)).filter(Boolean))].slice(0, 8)

function validate(v) {
  const e = {}
  if (v.title.trim().length < 3) e.title = 'Give your article a title (at least 3 characters).'
  if (v.title.trim().length > 200) e.title = 'Keep the title under 200 characters.'
  if (v.excerpt.length > 400) e.excerpt = 'Keep the summary under 400 characters.'
  if (v.body.trim().length < MIN_BODY) e.body = `Write at least ${MIN_BODY} characters of content.`
  if (parseTags(v.tags).length === 0 && v.tags.trim().length > 0) e.tags = 'Separate tags with commas.'
  return e
}

function EditorForm({ initial, articleId, feedback }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const isNew = !articleId
  const draftKey = `mnec-draft:${user.id}`

  // New articles restore an unsaved draft from this browser, if there is one.
  const restored = useMemo(() => {
    if (!isNew) return null
    try {
      const raw = localStorage.getItem(draftKey)
      const d = raw ? JSON.parse(raw) : null
      return d && (d.title || d.body) ? { ...BLANK, ...d, cover: null } : null
    } catch {
      return null
    }
  }, [isNew, draftKey])

  const [values, setValues] = useState(restored ?? initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [coverError, setCoverError] = useState('')
  const fileInput = useRef(null)
  const sessionUploads = useRef(new Set()) // covers uploaded in this visit (safe to delete if replaced)
  const submitted = useRef(false)

  const dirty = JSON.stringify(values) !== JSON.stringify(initial)

  // Autosave the draft of a new article (text only; the cover image is re-added by hand).
  useEffect(() => {
    if (!isNew || submitted.current) return undefined
    const t = setTimeout(() => {
      try {
        const { cover: _cover, ...text } = values
        if (text.title || text.body) localStorage.setItem(draftKey, JSON.stringify(text))
        else localStorage.removeItem(draftKey)
      } catch {
        /* private mode / quota: drafts are a convenience only */
      }
    }, 600)
    return () => clearTimeout(t)
  }, [values, isNew, draftKey])

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return undefined
    const onBeforeUnload = (e) => { if (!submitted.current) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }))
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }))
  }

  async function onPickCover(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = validateImage(file, 3)
    if (problem) return setCoverError(problem)
    setCoverError('')
    setUploading(true)
    try {
      const { path, url } = await uploadFile({ bucket: BUCKETS.covers, folder: user.id, file })
      sessionUploads.current.add(path)
      await dropCover(values.cover)
      setValues((v) => ({ ...v, cover: url }))
    } catch {
      setCoverError('Upload failed. Check your connection and try again.')
    } finally {
      setUploading(false)
    }
    return undefined
  }

  /** Delete a cover immediately only if it was uploaded during this visit; saved ones go on submit. */
  async function dropCover(url) {
    const path = pathFromPublicUrl(BUCKETS.covers, url)
    if (path && sessionUploads.current.has(path)) {
      sessionUploads.current.delete(path)
      try { await removeFile(BUCKETS.covers, path) } catch { /* harmless orphan */ }
    }
  }

  async function removeCover() {
    await dropCover(values.cover)
    setValues((v) => ({ ...v, cover: null }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setFormError('')
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setBusy(true)
    const payload = {
      title: values.title.trim(),
      excerpt: values.excerpt.trim() || null,
      body_md: values.body,
      category: values.category,
      tags: parseTags(values.tags),
      cover_image_url: values.cover,
    }
    const { error } = isNew
      ? await supabase.from('articles').insert(payload)
      : await supabase.from('articles').update(payload).eq('id', articleId)
    setBusy(false)

    if (error) {
      setFormError(
        /row-level security|permission/i.test(error.message)
          ? 'This article can no longer be edited — it may have been approved in the meantime.'
          : 'We could not save your article. Please try again.',
      )
      return
    }

    // The saved cover changed: the old file is no longer used.
    if (!isNew && initial.cover && initial.cover !== values.cover) {
      try { await removeFile(BUCKETS.covers, pathFromPublicUrl(BUCKETS.covers, initial.cover)) } catch { /* ignore */ }
    }
    submitted.current = true
    try { localStorage.removeItem(draftKey) } catch { /* ignore */ }
    navigate('/dashboard', {
      replace: true,
      state: { flash: isNew ? 'Thanks! Your article was submitted and is waiting for review.' : 'Your changes were saved and the article is back in the review queue.' },
    })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      {restored && (
        <FormAlert tone="ok">We restored the draft you were working on. Add a cover image again if you had one.</FormAlert>
      )}
      {feedback && (
        <div className="rounded-md border border-danger-700/25 bg-danger-100 px-4 py-3 text-sm text-danger-700">
          <p className="font-semibold">Reviewer's note</p>
          <p className="mt-1 whitespace-pre-line">{feedback}</p>
        </div>
      )}
      <FormAlert>{formError}</FormAlert>

      <Field label="Title" error={errors.title}>
        {(p) => <Input {...p} maxLength={200} value={values.title} onChange={set('title')} placeholder="What is your article about?" />}
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Category">
          {(p) => (
            <Select {...p} value={values.category} onChange={set('category')}>
              {Object.entries(LABELS.article).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Tags" hint="Up to 8, separated by commas — e.g. reactor, neutronics" error={errors.tags}>
          {(p) => <Input {...p} value={values.tags} onChange={set('tags')} />}
        </Field>
      </div>

      <Field
        label="Short summary"
        hint={`${values.excerpt.length}/400 — shown on article cards and in search results. Optional.`}
        error={errors.excerpt}
      >
        {(p) => <Textarea {...p} className="min-h-24" value={values.excerpt} onChange={set('excerpt')} />}
      </Field>

      <div>
        <p className="mb-1.5 text-sm font-medium">Cover image <span className="font-normal text-muted">(optional)</span></p>
        {values.cover ? (
          <div className="overflow-hidden rounded-md border border-line bg-surface">
            <img src={values.cover} alt="Cover preview" className="aspect-[16/7] w-full object-cover" />
            <div className="flex gap-2 p-3">
              <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()} disabled={uploading}>Replace image</Button>
              <Button variant="ghost" size="sm" onClick={removeCover} disabled={uploading}>Remove</Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="flex w-full flex-col items-center gap-2 rounded-md border border-dashed border-navy-300 bg-surface/60 px-4 py-8 text-muted hover:border-navy-900/50 disabled:opacity-60"
          >
            {uploading ? <LoaderCircle className="size-6 animate-spin" aria-hidden="true" /> : <ImagePlus className="size-6" aria-hidden="true" />}
            <span className="font-medium text-navy-900">{uploading ? 'Uploading…' : 'Add a cover image'}</span>
            <span className="text-sm">JPG, PNG, WebP or AVIF, up to 3 MB</span>
          </button>
        )}
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} onChange={onPickCover} />
        {coverError && <p role="alert" className="mt-1.5 text-sm text-danger-700">{coverError}</p>}
      </div>

      <Field
        label="Article"
        hint={`${values.body.trim().length.toLocaleString()} characters · Markdown and LaTeX equations ($…$) supported — check the Preview tab.`}
        error={errors.body}
      >
        {(p) => (
          <MarkdownEditor
            id={p.id}
            describedBy={p['aria-describedby']}
            invalid={p['aria-invalid']}
            value={values.body}
            onChange={(body) => { setValues((v) => ({ ...v, body })); if (errors.body) setErrors((x) => ({ ...x, body: undefined })) }}
          />
        )}
      </Field>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <Button type="submit" disabled={busy || uploading}>
          {busy ? 'Submitting…' : isNew ? 'Submit for review' : 'Save and re-submit'}
        </Button>
        <Button to="/dashboard" variant="ghost">Cancel</Button>
      </div>
    </form>
  )
}

function Loaded({ id }) {
  const { user } = useAuth()
  const query = useQuery(
    () => supabase.from('articles').select('*').eq('id', id).maybeSingle(),
    [id],
  )

  if (query.loading) return <div className="space-y-4"><Skeleton className="h-12" /><Skeleton className="h-96" /></div>
  const a = query.data
  if (query.error || !a) {
    return <EmptyState title="We couldn't find that article" action={<Button to="/dashboard">Back to dashboard</Button>} />
  }
  if (a.author_id !== user.id) {
    return <EmptyState title="You can only edit your own articles" action={<Button to="/dashboard">Back to dashboard</Button>} />
  }
  if (a.status === 'approved') {
    return (
      <EmptyState title="Approved articles are locked" action={<Button to="/dashboard">Back to dashboard</Button>}>
        Once an article is published it can't be changed. Ask a club admin if something needs correcting.
      </EmptyState>
    )
  }
  const initial = {
    title: a.title,
    category: a.category,
    tags: (a.tags ?? []).join(', '),
    excerpt: a.excerpt ?? '',
    body: a.body_md,
    cover: a.cover_image_url,
  }
  return <EditorForm initial={initial} articleId={a.id} feedback={a.status === 'rejected' ? a.admin_feedback : null} />
}

export default function ArticleEditor() {
  const { id } = useParams()
  return (
    <>
      <title>{id ? 'Edit article' : 'Write an article'} — MNEC</title>
      <Container size="narrow" className="py-10 sm:py-14">
        <Link to="/dashboard" className="text-sm font-medium text-glow-700 hover:text-navy-900">Back to dashboard</Link>
        <h1 className="mt-4 text-3xl sm:text-4xl">{id ? 'Edit article' : 'Write an article'}</h1>
        <p className="mt-3 flex gap-2 text-muted">
          <Info className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span>
            Submitted articles are reviewed by the club's admins. Once approved they are public; you can edit an
            article only until then.
          </span>
        </p>
        <div className="mt-8">{id ? <Loaded id={id} /> : <EditorForm initial={BLANK} articleId={null} feedback={null} />}</div>
      </Container>
    </>
  )
}
