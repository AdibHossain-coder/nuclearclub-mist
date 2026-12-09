import { supabase } from '@/lib/supabase'
import { BUCKETS, removeFiles } from '@/lib/storage'
import { LABELS } from '@/lib/format'
import Badge from '@/components/ui/Badge'
import CrudPage from '@/components/admin/CrudPage'
import ResourceFilesEditor from '@/components/admin/ResourceFilesEditor'

const config = {
  singular: 'resource',
  title: 'Resources',
  description: 'Courses, lecture notes, simulation guides and publications. Anyone can see the catalogue; only logged-in members can open the files you attach.',
  table: 'resources',
  select: 'id,title,slug,description,category,thumbnail_url,tags,is_published,display_order,created_at,resource_files(id)',
  order: [{ column: 'display_order', ascending: true }, { column: 'created_at', ascending: false }],
  searchKeys: ['title', 'description'],
  rowLabel: (r) => r.title,
  keepOpenAfterCreate: true,
  deleteNote: 'Its attached files are deleted too',
  emptyHint: 'Create a resource, then attach its files on the next screen.',
  columns: [
    { label: 'Resource', render: (r) => <><span className="font-medium">{r.title}</span><span className="block text-muted">{LABELS.resource[r.category]}</span></> },
    { label: 'Files', render: (r) => (r.resource_files?.length ? `${r.resource_files.length}` : <span className="text-muted">None yet</span>) },
    { label: 'Status', render: (r) => (r.is_published ? <Badge tone="ok">Published</Badge> : <Badge tone="neutral">Hidden</Badge>) },
  ],
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 200, wide: true },
    { name: 'category', label: 'Type', type: 'select', options: Object.entries(LABELS.resource).map(([value, label]) => ({ value, label })), default: 'lecture_note' },
    { name: 'display_order', label: 'Display order', type: 'number', required: true, min: 0, max: 9999, default: 100, hint: 'Smaller numbers appear first.' },
    { name: 'description', label: 'Description', type: 'textarea', maxLength: 600 },
    { name: 'tags', label: 'Tags', type: 'tags', hint: 'Comma-separated, e.g. reactor, neutronics' },
    { name: 'thumbnail_url', label: 'Thumbnail', type: 'image', folder: 'thumbnails', imageLabel: 'thumbnail', aspect: 'aspect-[16/9]' },
    { name: 'is_published', label: 'Published', type: 'checkbox', default: true },
  ],
  // The attached storage objects are not removed by the database cascade, so do it here.
  beforeDelete: async (row) => {
    const { data } = await supabase.from('resource_files').select('file_path').eq('resource_id', row.id)
    await removeFiles(BUCKETS.files, (data ?? []).map((f) => f.file_path)).catch(() => {})
  },
  extra: ({ row }) => <ResourceFilesEditor resourceId={row.id} />,
}

export default function ManageResources() {
  return <CrudPage config={config} />
}
