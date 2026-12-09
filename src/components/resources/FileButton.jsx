import { useState } from 'react'
import { Download, ExternalLink, FileText, LoaderCircle, Play } from 'lucide-react'
import { getSignedUrl } from '@/lib/storage'
import Button from '@/components/ui/Button'

/**
 * One member-only file or link.
 *   file  → opens a short-lived signed URL in a new tab (+ a separate download button)
 *   video → file in storage plays in a dialog; an external video link opens in a new tab
 *   link  → external URL
 */
export default function FileButton({ file, onPlay }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function view() {
    setBusy(true); setError('')
    // Open the tab synchronously (before awaiting) so popup blockers allow it.
    const tab = window.open('', '_blank')
    try {
      const url = await getSignedUrl(file.file_path, 600)
      if (tab) { tab.opener = null; tab.location.href = url } else window.location.href = url
    } catch {
      tab?.close()
      setError('Could not open this file. Make sure you are logged in as a member.')
    } finally { setBusy(false) }
  }

  async function download() {
    setBusy(true); setError('')
    try {
      const url = await getSignedUrl(file.file_path, 300, { download: true })
      const a = document.createElement('a')
      a.href = url
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch {
      setError('Could not download this file. Make sure you are logged in as a member.')
    } finally { setBusy(false) }
  }

  async function play() {
    setBusy(true); setError('')
    try {
      onPlay(await getSignedUrl(file.file_path, 3600), file.label)
    } catch {
      setError('Could not load this video. Make sure you are logged in as a member.')
    } finally { setBusy(false) }
  }

  const Spin = <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
  let main
  if (file.external_url) {
    main = (
      <Button href={file.external_url} variant="outline" size="sm">
        {file.kind === 'video' ? <Play className="size-4" aria-hidden="true" /> : <ExternalLink className="size-4" aria-hidden="true" />}
        {file.label}
      </Button>
    )
  } else if (file.kind === 'video') {
    main = (
      <Button variant="outline" size="sm" onClick={play} disabled={busy}>
        {busy ? Spin : <Play className="size-4" aria-hidden="true" />}{file.label}
      </Button>
    )
  } else {
    main = (
      <Button variant="outline" size="sm" onClick={view} disabled={busy}>
        {busy ? Spin : <FileText className="size-4" aria-hidden="true" />}{file.label}
      </Button>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-1.5">
        {main}
        {file.file_path && file.kind !== 'video' && (
          <button
            type="button"
            onClick={download}
            disabled={busy}
            aria-label={`Download ${file.label}`}
            title="Download"
            className="grid size-9 place-items-center rounded-md text-navy-800 hover:bg-navy-100 disabled:opacity-50"
          >
            <Download className="size-4" />
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-1.5 text-sm text-danger-700">{error}</p>}
    </div>
  )
}
