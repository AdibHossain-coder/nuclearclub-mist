import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BUCKETS, removeFile, uploadFile, validateImage } from '@/lib/storage'
import { FormAlert } from '@/components/auth/AuthCard'
import Button from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Input'

const MAX_FILES = 30

/** Upload several photos into one album in a single go. Titles and captions can be edited afterwards. */
export default function GalleryBulkUpload({ rows, onDone }) {
  const [album, setAlbum] = useState('')
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [files, setFiles] = useState([])
  const [progress, setProgress] = useState(null) // { done, total }
  const [result, setResult] = useState(null)
  const input = useRef(null)
  const albums = [...new Set(rows.map((r) => r.album).filter(Boolean))].sort()

  function choose(e) {
    const picked = [...(e.target.files ?? [])]
    e.target.value = ''
    const problems = []
    const ok = []
    picked.slice(0, MAX_FILES).forEach((f) => {
      const p = validateImage(f, 5)
      if (p) problems.push(`${f.name}: ${p}`)
      else ok.push(f)
    })
    if (picked.length > MAX_FILES) problems.push(`Only the first ${MAX_FILES} files were kept.`)
    setFiles(ok)
    setResult(problems.length ? { tone: 'danger', message: problems.join(' ') } : null)
  }

  async function submit(e) {
    e.preventDefault()
    if (!album.trim()) return setResult({ tone: 'danger', message: 'Name the album or event these photos belong to.' })
    if (!/^\d{4}$/.test(year.trim())) return setResult({ tone: 'danger', message: 'Enter the year as four digits, for example 2026.' })
    if (!files.length) return setResult({ tone: 'danger', message: 'Choose at least one photo.' })

    setResult(null)
    setProgress({ done: 0, total: files.length })
    const uploaded = []
    const failed = []
    for (const [i, f] of files.entries()) {
      try {
        const { path, url } = await uploadFile({ bucket: BUCKETS.media, folder: 'gallery', file: f })
        uploaded.push({ path, url })
      } catch {
        failed.push(f.name)
      }
      setProgress({ done: i + 1, total: files.length })
    }

    if (uploaded.length) {
      const base = rows.length
      const { error } = await supabase.from('gallery').insert(
        uploaded.map((u, i) => ({ image_url: u.url, storage_path: u.path, album: album.trim(), year: Number(year), display_order: base + i + 1 })),
      )
      if (error) {
        await Promise.all(uploaded.map((u) => removeFile(BUCKETS.media, u.path).catch(() => {})))
        setProgress(null)
        return setResult({ tone: 'danger', message: 'The photos uploaded but could not be saved to the gallery, so they were removed. Please try again.' })
      }
    }
    setProgress(null)
    setFiles([])
    setResult({
      tone: failed.length ? 'danger' : 'ok',
      message: `Added ${uploaded.length} photo${uploaded.length === 1 ? '' : 's'} to “${album.trim()}”.${failed.length ? ` ${failed.length} failed: ${failed.join(', ')}.` : ' Edit titles and captions below.'}`,
    })
    onDone()
    return undefined
  }

  const busy = progress != null
  return (
    <form onSubmit={submit} noValidate className="mb-10 rounded-lg border border-line bg-surface p-5 sm:p-6">
      <h2 className="text-xl">Upload several photos</h2>
      <p className="mt-1 text-sm text-muted">Pick an album and year, then choose up to {MAX_FILES} photos (5 MB each). For one photo with a caption, use “New photo”.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label="Album / event">
          {(p) => (
            <>
              <Input {...p} list="album-list" autoComplete="off" value={album} onChange={(e) => setAlbum(e.target.value)} placeholder="Case Study Competition" />
              <datalist id="album-list">{albums.map((a) => <option key={a} value={a} />)}</datalist>
            </>
          )}
        </Field>
        <Field label="Year">{(p) => <Input {...p} inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} />}</Field>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => input.current?.click()} disabled={busy}><Upload className="size-4" aria-hidden="true" />Choose photos</Button>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" tabIndex={-1} onChange={choose} />
        {files.length > 0 && <span className="text-sm text-muted">{files.length} photo{files.length === 1 ? '' : 's'} selected</span>}
      </div>
      {files.length > 0 && <p className="mt-2 truncate text-sm text-muted">{files.map((f) => f.name).join(', ')}</p>}
      {busy && (
        <div className="mt-4" role="status">
          <div className="h-2 overflow-hidden rounded bg-navy-100"><div className="h-full bg-glow-700 transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>
          <p className="mt-1.5 text-sm text-muted">Uploading {progress.done} of {progress.total}…</p>
        </div>
      )}
      {result && <div className="mt-4"><FormAlert tone={result.tone}>{result.message}</FormAlert></div>}
      <div className="mt-5"><Button type="submit" disabled={busy || files.length === 0}>{busy ? 'Uploading…' : `Upload ${files.length || ''} photo${files.length === 1 ? '' : 's'}`.replace('  ', ' ')}</Button></div>
    </form>
  )
}
