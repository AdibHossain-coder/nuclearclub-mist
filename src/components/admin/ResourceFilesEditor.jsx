import { useRef, useState } from 'react'
import { ExternalLink, FileText, Play, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BUCKETS, removeFile, uploadFile } from '@/lib/storage'
import { useQuery } from '@/hooks/useQuery'
import { FormAlert } from '@/components/auth/AuthCard'
import Button from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Input'
import Skeleton from '@/components/ui/Skeleton'

const MAX_MB = 50
// Must match the allowed types of the private 'resource-files' bucket (schema.sql).
const FILE_TYPES = {
  'application/pdf': 'PDF',
  'application/vnd.ms-powerpoint': 'PowerPoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint',
  'application/msword': 'Word',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
  'application/vnd.ms-excel': 'Excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
  'application/zip': 'ZIP',
  'video/mp4': 'MP4 video',
}
const KIND_ICON = { file: FileText, video: Play, link: ExternalLink }

/** Files and links attached to one resource. Members-only: files live in the private bucket. */
export default function ResourceFilesEditor({ resourceId }) {
  const query = useQuery(
    () => supabase.from('resource_files').select('*').eq('resource_id', resourceId).order('display_order').order('created_at'),
    [resourceId],
  )
  const [source, setSource] = useState('upload') // upload | link
  const [label, setLabel] = useState('')
  const [url, setUrl] = useState('')
  const [linkKind, setLinkKind] = useState('link')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const picker = useRef(null)
  const files = query.data ?? []

  async function add(e) {
    e.preventDefault()
    setError('')
    if (!label.trim()) return setError('Give the file a label members will see, for example "Lecture 1 slides".')
    let row
    if (source === 'upload') {
      if (!file) return setError('Choose a file to upload.')
      if (!FILE_TYPES[file.type]) return setError('That file type is not allowed. Use PDF, Word, PowerPoint, Excel, ZIP or MP4.')
      if (file.size > MAX_MB * 1024 * 1024) return setError(`That file is larger than ${MAX_MB} MB. Host large videos elsewhere and add them as a link.`)
    } else if (!/^https?:\/\/\S+$/i.test(url.trim())) {
      return setError('Enter a full link starting with https://')
    }

    setBusy(true)
    let uploadedPath = null
    try {
      if (source === 'upload') {
        const { path } = await uploadFile({ bucket: BUCKETS.files, folder: resourceId, file })
        uploadedPath = path
        row = { kind: file.type === 'video/mp4' ? 'video' : 'file', file_path: path, external_url: null }
      } else {
        row = { kind: linkKind, file_path: null, external_url: url.trim() }
      }
      const { error: err } = await supabase.from('resource_files').insert({ resource_id: resourceId, label: label.trim(), display_order: files.length + 1, ...row })
      if (err) throw err
      setLabel(''); setUrl(''); setFile(null)
      if (picker.current) picker.current.value = ''
      query.refetch()
    } catch {
      if (uploadedPath) removeFile(BUCKETS.files, uploadedPath).catch(() => {})
      setError('Could not add that. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
    return undefined
  }

  async function remove(f) {
    setError('')
    const { error: err } = await supabase.from('resource_files').delete().eq('id', f.id)
    if (err) return setError('Could not remove that file.')
    if (f.file_path) removeFile(BUCKETS.files, f.file_path).catch(() => {})
    query.refetch()
    return undefined
  }

  return (
    <section aria-labelledby="files-heading" className="mt-8 border-t border-line pt-6">
      <h3 id="files-heading" className="text-lg">Files and links</h3>
      <p className="mt-1 text-sm text-muted">Only logged-in members can open these. Visitors see the resource but not its files.</p>

      <div className="mt-4">
        {query.loading && !query.data ? (
          <Skeleton className="h-16" />
        ) : files.length === 0 ? (
          <p className="text-sm text-muted">Nothing attached yet.</p>
        ) : (
          <ul className="divide-y divide-line rounded-md border border-line bg-white">
            {files.map((f) => {
              const Icon = KIND_ICON[f.kind] ?? FileText
              return (
                <li key={f.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="flex min-w-0 items-center gap-2.5 text-sm">
                    <Icon className="size-4 shrink-0 text-glow-700" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{f.label}</span>
                      <span className="block truncate text-muted">{f.file_path ? 'Uploaded file' : f.external_url}</span>
                    </span>
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => remove(f)} aria-label={`Remove ${f.label}`}>
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <form onSubmit={add} noValidate className="mt-5 grid gap-4 rounded-md bg-navy-100/50 p-4 sm:grid-cols-2">
        <p className="text-sm font-medium sm:col-span-2">Add a file or link</p>
        <div className="sm:col-span-2"><FormAlert>{error}</FormAlert></div>
        <Field label="Label shown to members">{(p) => <Input {...p} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Lecture 1 slides" />}</Field>
        <Field label="Source">
          {(p) => (
            <Select {...p} value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="upload">Upload a file</option>
              <option value="link">Link to a page or video</option>
            </Select>
          )}
        </Field>
        {source === 'upload' ? (
          <Field label="File" hint={`PDF, Word, PowerPoint, Excel, ZIP or MP4, up to ${MAX_MB} MB.`} className="sm:col-span-2">
            {(p) => <input {...p} ref={picker} type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-white" />}
          </Field>
        ) : (
          <>
            <Field label="Link">{(p) => <Input {...p} type="url" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} />}</Field>
            <Field label="Opens as">
              {(p) => (
                <Select {...p} value={linkKind} onChange={(e) => setLinkKind(e.target.value)}>
                  <option value="link">Web page</option>
                  <option value="video">Video</option>
                </Select>
              )}
            </Field>
          </>
        )}
        <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? 'Adding…' : 'Add to this resource'}</Button></div>
      </form>
    </section>
  )
}
