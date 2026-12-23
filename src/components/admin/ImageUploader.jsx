import { useRef, useState } from 'react'
import { ImagePlus, LoaderCircle } from 'lucide-react'
import { BUCKETS, uploadFile, validateImage } from '@/lib/storage'
import Button from '@/components/ui/Button'

/**
 * Upload one image to a public bucket. Does not delete anything itself: the form tells its
 * parent about each upload (`onUploaded`) so unsaved uploads can be cleaned up on cancel,
 * and replaced images removed only after the record is saved.
 */
export default function ImageUploader({ value, onChange, onUploaded, folder, bucket = BUCKETS.media, maxMB = 5, label = 'image', aspect = 'aspect-[16/9]' }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pick(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = validateImage(file, maxMB)
    if (problem) return setError(problem)
    setError('')
    setBusy(true)
    try {
      const { path, url } = await uploadFile({ bucket, folder, file })
      onUploaded?.({ bucket, path, url })
      onChange(url, path)
    } catch {
      setError('Upload failed. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
    return undefined
  }

  return (
    <div>
      {value ? (
        <div className="overflow-hidden rounded-md border border-line bg-surface">
          <img src={value} alt={`Current ${label}`} className={`${aspect} w-full object-cover`} />
          <div className="flex gap-2 p-2.5">
            <Button size="sm" variant="outline" onClick={() => input.current?.click()} disabled={busy}>
              {busy ? 'Uploading…' : `Replace ${label}`}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onChange(null, null)} disabled={busy}>Remove</Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="flex w-full flex-col items-center gap-1.5 rounded-md border border-dashed border-navy-300 bg-surface/60 px-4 py-6 text-sm text-muted hover:border-navy-900/50 disabled:opacity-60"
        >
          {busy ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : <ImagePlus className="size-5" aria-hidden="true" />}
          <span className="font-medium text-navy-900">{busy ? 'Uploading…' : `Add ${label}`}</span>
          <span>JPG, PNG, WebP or AVIF, up to {maxMB} MB</span>
        </button>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} onChange={pick} />
      {error && <p role="alert" className="mt-1.5 text-sm text-danger-700">{error}</p>}
    </div>
  )
}
