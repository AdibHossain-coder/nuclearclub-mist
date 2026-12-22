import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import CrudPage from '@/components/admin/CrudPage'

const SECTIONS = [
  { value: 'faculty_advisor', label: 'Faculty advisor' },
  { value: 'executive', label: 'Executive committee' },
  { value: 'past_executive', label: 'Past leadership' },
]
const labelOf = (v) => SECTIONS.find((s) => s.value === v)?.label ?? v

const config = {
  singular: 'panel member',
  plural: 'panel members',
  title: 'Panel',
  description: 'The faculty advisor and executive committee. Leave the name empty to show a role as “To be announced”.',
  table: 'panel_members',
  order: [{ column: 'section', ascending: true }, { column: 'display_order', ascending: true }],
  searchKeys: ['full_name', 'role_title'],
  rowLabel: (r) => r.full_name ?? r.role_title,
  emptyHint: 'Add the roles of your executive committee. Visitors see them on the People page, grouped by year.',
  columns: [
    { label: 'Member', render: (r) => (
      <span className="flex items-center gap-3">
        <Avatar src={r.photo_url} name={r.full_name} className="size-10" />
        <span><span className="font-medium">{r.full_name ?? <span className="text-muted">To be announced</span>}</span><span className="block text-muted">{r.role_title}</span></span>
      </span>
    ) },
    { label: 'Section', render: (r) => labelOf(r.section) },
    { label: 'Year', render: (r) => <span className="text-muted">{r.year ?? '—'}</span> },
    { label: 'Term', render: (r) => <span className="text-muted">{r.term ?? '—'}</span> },
    { label: 'Status', render: (r) => (r.is_current ? <Badge tone="ok">Current</Badge> : <Badge tone="neutral">Past</Badge>) },
  ],
  // The year decides which tab an executive member appears under, so executive members need one.
  validate: (v) => (v.section !== 'faculty_advisor' && String(v.year ?? '').trim() === '' ? { year: 'Year is required for executive committee members.' } : {}),
  fields: [
    { name: 'section', label: 'Section', type: 'select', options: SECTIONS, default: 'executive' },
    { name: 'role_title', label: 'Role', type: 'text', required: true, maxLength: 100, hint: 'e.g. President, General Secretary' },
    { name: 'full_name', label: 'Name', type: 'text', maxLength: 120, hint: 'Empty = “To be announced”.' },
    { name: 'designation', label: 'Designation', type: 'text', maxLength: 150, hint: 'e.g. Lecturer, Dept. of NSE' },
    { name: 'batch', label: 'Batch', type: 'text', maxLength: 30 },
    { name: 'year', label: 'Year', type: 'number', min: 2000, max: 2100, default: () => new Date().getFullYear(), hint: 'The committee year, e.g. 2026. Executive members appear under this year tab on the People page. Leave empty for the faculty advisor.' },
    { name: 'term', label: 'Term', type: 'text', maxLength: 60, hint: 'e.g. 2026–27 (optional).' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'linkedin_url', label: 'LinkedIn link', type: 'url' },
    { name: 'facebook_url', label: 'Facebook link', type: 'url' },
    { name: 'display_order', label: 'Display order', type: 'number', required: true, min: 0, max: 9999, default: 100, hint: 'Smaller numbers appear first.' },
    { name: 'bio', label: 'Short bio', type: 'textarea', maxLength: 500 },
    { name: 'photo_url', label: 'Photo', type: 'image', folder: 'panel', aspect: 'aspect-square', imageLabel: 'photo', maxMB: 3 },
    { name: 'is_current', label: 'Current member', type: 'checkbox', default: true, hint: 'Untick for past leadership.' },
  ],
}

export default function ManagePanel() {
  return <CrudPage config={config} />
}
