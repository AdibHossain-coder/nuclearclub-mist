const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'short' })

/** "12 Mar 2025" from an ISO date or timestamp. Returns '' for empty input. */
export function formatDate(value) {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : dateFmt.format(d)
}

/** "12–14 Mar 2025" / "28 Feb – 2 Mar 2025" / single date. */
export function formatDateRange(start, end) {
  if (!start) return ''
  if (!end || end === start) return formatDate(start)
  const a = new Date(start)
  const b = new Date(end)
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()}–${b.getDate()} ${monthFmt.format(a)} ${a.getFullYear()}`
  }
  return `${formatDate(start)} – ${formatDate(end)}`
}

/** Best label for an activity: exact date, else its period label, else the year. */
export function activityWhen(a) {
  return formatDateRange(a.event_date, a.end_date) || a.period_label || (a.year ? String(a.year) : '')
}

/** Reading time in whole minutes (min 1) for Markdown or plain text. */
export function readingMinutes(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

export function truncate(text = '', max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean
}

export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

/** Human labels for the category values used in the database. */
export const LABELS = {
  news: {
    announcement: 'Announcement', event: 'Event', achievement: 'Achievement',
    notice: 'Notice', publication: 'Publication', general: 'General',
  },
  article: {
    research_summary: 'Research summary', explainer: 'Explainer', reactor_physics: 'Reactor physics',
    opinion: 'Opinion', radiation_safety: 'Radiation safety', medical_applications: 'Medical applications',
    event_report: 'Event report', other: 'Other',
  },
  activity: {
    workshop: 'Workshop', seminar: 'Seminar', competition: 'Competition', webinar: 'Webinar',
    publication: 'Publication', industrial_visit: 'Industrial visit', recruitment: 'Recruitment', other: 'Other',
  },
  resource: {
    course: 'Course', lecture_note: 'Lecture notes', simulation_guide: 'Simulation guide',
    publication: 'Publication', video: 'Video', other: 'Other',
  },
  status: { pending: 'Pending review', approved: 'Approved', rejected: 'Changes requested' },
  member: { pending: 'Waiting for approval', approved: 'Approved', rejected: 'Not approved', suspended: 'Suspended' },
}
