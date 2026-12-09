import { LABELS, formatDate } from '@/lib/format'
import Badge from '@/components/ui/Badge'
import CrudPage, { nowLocalInput } from '@/components/admin/CrudPage'

const options = (map) => Object.entries(map).map(([value, label]) => ({ value, label }))

const config = {
  singular: 'news post',
  plural: 'news posts',
  title: 'News',
  description: 'Official announcements shown on the News page and the home page. Posts support Markdown.',
  table: 'news',
  select: 'id,title,slug,excerpt,body,category,cover_image_url,is_featured,is_published,published_at',
  order: [{ column: 'published_at', ascending: false }],
  searchKeys: ['title', 'excerpt'],
  rowLabel: (r) => r.title,
  emptyHint: 'Announcements you publish will appear on the News page.',
  columns: [
    { label: 'Post', render: (r) => <><span className="font-medium">{r.title}</span><span className="block text-muted">{LABELS.news[r.category]}</span></> },
    { label: 'Status', render: (r) => (new Date(r.published_at) > new Date() ? <Badge tone="fuel">Scheduled</Badge> : r.is_published ? <Badge tone="ok">Published</Badge> : <Badge tone="neutral">Draft</Badge>) },
    { label: 'Date', render: (r) => <span className="whitespace-nowrap text-muted">{formatDate(r.published_at)}</span> },
  ],
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 200, wide: true },
    { name: 'category', label: 'Category', type: 'select', options: options(LABELS.news), default: 'announcement' },
    { name: 'published_at', label: 'Publish date and time', type: 'datetime', required: true, default: nowLocalInput, hint: 'A future time schedules the post.' },
    { name: 'excerpt', label: 'Short summary', type: 'textarea', maxLength: 300, hint: 'Shown in lists. Optional.' },
    { name: 'body', label: 'Post', type: 'markdown', required: true },
    { name: 'cover_image_url', label: 'Cover image', type: 'image', folder: 'news', imageLabel: 'cover image' },
    { name: 'is_featured', label: 'Feature this post', type: 'checkbox', hint: 'Featured posts can be highlighted on the home page.' },
    { name: 'is_published', label: 'Published', type: 'checkbox', default: true, hint: 'Untick to keep it as a draft.' },
  ],
}

export default function ManageNews() {
  return <CrudPage config={config} />
}
