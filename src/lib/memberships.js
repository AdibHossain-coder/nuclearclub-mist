// Pure helpers for membership-number entry (kept separate so they are easy to test).

const VALID = /^[A-Z0-9][A-Z0-9-]{2,39}$/

/** Split pasted text / CSV cells into normalised, de-duplicated numbers. */
export function parseNumbers(text = '') {
  const tokens = text.split(/[\s,;]+/).map((t) => t.trim().toUpperCase()).filter(Boolean)
  const seen = new Set()
  const valid = []
  const invalid = []
  let duplicates = 0
  tokens.forEach((t) => {
    if (!VALID.test(t)) { if (!invalid.includes(t)) invalid.push(t); return }
    if (seen.has(t)) { duplicates += 1; return }
    seen.add(t)
    valid.push(t)
  })
  return { valid, invalid, duplicates }
}

/** MNEC-2026-001 … MNEC-2026-050 */
export function generateRange({ prefix, start, end, pad = 3 }) {
  const from = Number(start)
  const to = Number(end)
  if (!prefix || !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < from) return []
  const out = []
  for (let n = from; n <= Math.min(to, from + 499); n += 1) out.push(`${prefix}${String(n).padStart(pad, '0')}`)
  return out
}

/** CSV text → one number per line. Skips a header row such as "membership_number". */
export async function csvToText(csv) {
  const { default: Papa } = await import('papaparse')
  const { data } = Papa.parse(csv, { skipEmptyLines: true })
  return data
    .flat()
    .map((c) => String(c ?? '').trim())
    .filter((c) => c && !/^(membership[\s_-]*(number|no)?|number|id)$/i.test(c))
    .join('\n')
}

export async function downloadCsv(filename, rows) {
  const { default: Papa } = await import('papaparse')
  // prefix cells that start with = + - @ so spreadsheets don't run them as formulas
  const safe = rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'string' && /^[=+@]/.test(v) ? `'${v}` : v])))
  const url = URL.createObjectURL(new Blob([Papa.unparse(safe)], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
