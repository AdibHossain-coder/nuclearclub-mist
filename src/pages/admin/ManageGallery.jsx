import { formatDate } from '@/lib/format'
import Badge from '@/components/ui/Badge'
import CrudPage from '@/components/admin/CrudPage'
import GalleryBulkUpload from '@/components/admin/GalleryBulkUpload'

const config = {
  singular: 'photo',
  title: 'Gallery',
  description: 'Event photos shown on the Gallery page. Featured photos also appear in the slider at the top.',
  table: 'gallery',
  order: [{ column: 'year', ascending: false, nullsFirst: false }, { column: 'album', ascending: true }, { column: 'display_order', ascending: true }],
  searchKeys: ['title', 'caption', 'album'],
  rowLabel: (r) => r.title ?? `${r.album} photo`,
  emptyHint: 'Use “Upload several photos” above to add a whole event at once.',
  header: ({ rows, refetch }) => <GalleryBulkUpload rows={rows} onDone={refetch} />,
  columns: [
    { label: 'Photo', render: (r) => <img src={r.image_url} alt="" loading="lazy" className="h-14 w-20 rounded object-cover" /> },
    { label: 'Details', render: (r) => <><span className="font-medium">{r.title ?? <span className="text-muted">Untitled</span>}</span><span className="block text-muted">{r.album}{r.year ? ` · ${r.year}` : ''}</span></> },
    { label: 'Status', render: (r) => <span className="flex gap-1.5">{r.is_published ? <Badge tone="ok">Published</Badge> : <Badge tone="neutral">Hidden</Badge>}{r.is_featured && <Badge tone="fuel">Featured</Badge>}</span> },
    { label: 'Added', render: (r) => <span className="whitespace-nowrap text-muted">{formatDate(r.created_at)}</span> },
  ],
  fields: [
    { name: 'image_url', label: 'Photo', type: 'image', required: true, folder: 'gallery', pathField: 'storage_path', aspect: 'aspect-[4/3]', imageLabel: 'photo' },
    { name: 'title', label: 'Title', type: 'text', maxLength: 150 },
    { name: 'album', label: 'Album / event', type: 'text', required: true, maxLength: 120, suggest: true, hint: 'Photos with the same album name are grouped together.' },
    { name: 'year', label: 'Year', type: 'number', min: 2000, max: 2100, default: () => new Date().getFullYear() },
    { name: 'display_order', label: 'Display order', type: 'number', required: true, min: 0, max: 9999, default: 100 },
    { name: 'caption', label: 'Caption', type: 'textarea', maxLength: 300 },
    { name: 'is_featured', label: 'Feature in the slider', type: 'checkbox' },
    { name: 'is_published', label: 'Published', type: 'checkbox', default: true },
  ],
}

export default function ManageGallery() {
  return <CrudPage config={config} />
}
