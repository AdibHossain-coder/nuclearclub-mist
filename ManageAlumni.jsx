import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import CrudPage from '@/components/admin/CrudPage'

const config = {
  singular: 'alumnus',
  plural: 'alumni',
  title: 'Alumni',
  description: 'Notable MNEC alumni, shown in the sliding row at the bottom of the People page.',
  table: 'alumni',
  order: [{ column: 'display_order', ascending: true }, { column: 'full_name', ascending: true }],
  searchKeys: ['full_name', 'job_title', 'affiliation', 'batch'],
  rowLabel: (r) => r.full_name,
  emptyHint: 'Add alumni so current students can see where MNEC members go next.',
  columns: [
    { label: 'Alumnus', render: (r) => (
      <span className="flex items-center gap-3">
        <Avatar src={r.photo_url} name={r.full_name} className="size-10" />
        <span><span className="font-medium">{r.full_name}</span><span className="block text-muted">{[r.job_title, r.affiliation].filter(Boolean).join(', ') || '—'}</span></span>
      </span>
    ) },
    { label: 'Batch', render: (r) => r.batch ?? '—' },
    { label: 'Status', render: (r) => (r.is_published ? <Badge tone="ok">Published</Badge> : <Badge tone="neutral">Hidden</Badge>) },
  ],
  fields: [
    { name: 'full_name', label: 'Full name', type: 'text', required: true, maxLength: 120 },
    { name: 'batch', label: 'Batch', type: 'text', maxLength: 30 },
    { name: 'job_title', label: 'Current role', type: 'text', maxLength: 150 },
    { name: 'affiliation', label: 'Organisation', type: 'text', maxLength: 150 },
    { name: 'club_role', label: 'Role held in MNEC', type: 'text', maxLength: 100 },
    { name: 'linkedin_url', label: 'LinkedIn link', type: 'url' },
    { name: 'display_order', label: 'Display order', type: 'number', required: true, min: 0, max: 9999, default: 100 },
    { name: 'bio', label: 'Short bio', type: 'textarea', maxLength: 500 },
    { name: 'photo_url', label: 'Photo', type: 'image', folder: 'alumni', aspect: 'aspect-square', imageLabel: 'photo', maxMB: 3 },
    { name: 'is_published', label: 'Show in the public directory', type: 'checkbox', default: true },
  ],
}

export default function ManageAlumni() {
  return <CrudPage config={config} />
}
