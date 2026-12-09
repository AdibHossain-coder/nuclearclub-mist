import { LABELS, activityWhen } from '@/lib/format'
import Badge from '@/components/ui/Badge'
import CrudPage from '@/components/admin/CrudPage'

const config = {
  singular: 'activity',
  title: 'Activities',
  description: 'Workshops, seminars, competitions, webinars and publications. Give an exact date, or just a year or period if the date is unknown.',
  table: 'activities',
  order: [{ column: 'year', ascending: false, nullsFirst: false }, { column: 'event_date', ascending: false, nullsFirst: false }],
  searchKeys: ['title', 'summary', 'location'],
  rowLabel: (r) => r.title,
  emptyHint: 'Activities appear on the Activities page and in the home page carousel.',
  columns: [
    { label: 'Activity', render: (r) => <><span className="font-medium">{r.title}</span><span className="block text-muted">{LABELS.activity[r.category]}</span></> },
    { label: 'When', render: (r) => <span className="whitespace-nowrap text-muted">{activityWhen(r) || '—'}</span> },
    { label: 'Status', render: (r) => <span className="flex gap-1.5">{r.is_published ? <Badge tone="ok">Published</Badge> : <Badge tone="neutral">Draft</Badge>}{r.is_featured && <Badge tone="fuel">Featured</Badge>}</span> },
  ],
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 200, wide: true },
    { name: 'category', label: 'Type', type: 'select', options: Object.entries(LABELS.activity).map(([value, label]) => ({ value, label })), default: 'other' },
    { name: 'location', label: 'Location', type: 'text', maxLength: 150 },
    { name: 'event_date', label: 'Start date', type: 'date' },
    { name: 'end_date', label: 'End date', type: 'date', hint: 'For multi-day events.' },
    { name: 'year', label: 'Year', type: 'number', min: 2000, max: 2100, hint: 'Filled in from the start date if you leave it empty.' },
    { name: 'period_label', label: 'Period label', type: 'text', maxLength: 60, hint: 'For undated items, e.g. "2022–23" or "Founding years".' },
    { name: 'summary', label: 'Summary', type: 'textarea', maxLength: 300, hint: 'One or two sentences, shown on cards.' },
    { name: 'description', label: 'Description', type: 'textarea', maxLength: 3000 },
    { name: 'highlights', label: 'Highlights', type: 'textarea', maxLength: 600, hint: 'Winners, results or standout moments. Optional.' },
    { name: 'registration_url', label: 'Registration link', type: 'url', wide: true },
    { name: 'cover_image_url', label: 'Cover image', type: 'image', folder: 'activities', imageLabel: 'cover image' },
    { name: 'is_featured', label: 'Feature on the home page carousel', type: 'checkbox' },
    { name: 'is_published', label: 'Published', type: 'checkbox', default: true },
  ],
  validate: (v) => {
    const e = {}
    if (v.event_date && v.end_date && v.end_date < v.event_date) e.end_date = 'The end date cannot be before the start date.'
    if (!v.event_date && !v.year.trim() && !v.period_label.trim()) e.year = 'Give a date, a year or a period label so visitors can place it in time.'
    return e
  },
  toPayload: (p) => ({ ...p, year: p.year ?? (p.event_date ? Number(p.event_date.slice(0, 4)) : null) }),
}

export default function ManageActivities() {
  return <CrudPage config={config} />
}
