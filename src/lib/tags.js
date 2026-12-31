// Article topics are free tags. These are the suggestions offered in the editor (the old categories first);
// tags other members already used are suggested too, and anyone can type a new one.
export const PRESET_TAGS = [
  'explainer', 'research-summary', 'reactor-physics', 'radiation-safety', 'medical-applications', 'event-report',
  'opinion', 'nuclear-policy', 'nuclear-safety', 'nuclear-medicine', 'reactor-design', 'fusion', 'safeguards',
  'waste-management', 'history', 'careers',
]

export const MAX_TAGS = 8
export const MAX_TAG_LENGTH = 30

/** "Reactor  Physics!" -> "reactor-physics" */
export function normalizeTag(text) {
  return String(text ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_TAG_LENGTH)
    .replace(/-$/, '')
}

/** "reactor-physics" -> "Reactor physics" */
export function tagLabel(tag) {
  const t = String(tag ?? '').replace(/-/g, ' ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Accepts an array, or the old comma-separated string kept in saved drafts. */
export function asTags(value) {
  const list = Array.isArray(value) ? value : String(value ?? '').split(',')
  return [...new Set(list.map(normalizeTag).filter(Boolean))].slice(0, MAX_TAGS)
}

/** Count how often each tag appears in a list of articles: [{ tag, count }] most used first. */
export function countTags(articles) {
  const counts = new Map()
  for (const a of articles ?? []) for (const t of a.tags ?? []) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()].map(([tag, count]) => ({ tag, count })).sort((x, y) => y.count - x.count || x.tag.localeCompare(y.tag))
}
