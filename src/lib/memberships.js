// Pure helpers for membership-number + student-ID entry.

const VALID_NUMBER = /^[A-Z0-9][A-Z0-9-]{2,39}$/
const VALID_STUDENT_ID = /^[A-Z0-9][A-Z0-9._/-]{0,39}$/

/**
 * Parses lines like:
 *   MNEC-2026-001, 2218015
 *   MNEC-2026-002 | 2218019
 */
export function parsePairs(text = '') {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  const seenNumbers = new Set()
  const seenStudents = new Set()
  const valid = []
  const invalid = []
  let duplicates = 0

  for (const line of lines) {
    const parts = line.split(/[,|\t;]+/).map((p) => p.trim().toUpperCase()).filter(Boolean)
    const membership_number = parts[0] ?? ''
    const student_id = parts[1] ?? ''

    if (!VALID_NUMBER.test(membership_number) || !VALID_STUDENT_ID.test(student_id)) {
      invalid.push(line)
      continue
    }
    if (seenNumbers.has(membership_number) || seenStudents.has(student_id)) {
      duplicates += 1
      continue
    }
    seenNumbers.add(membership_number)
    seenStudents.add(student_id)
    valid.push({ membership_number, student_id })
  }

  return { valid, invalid, duplicates }
}

/** MNEC-2026-001 … MNEC-2026-050 */
export function generateRange({ prefix, start, end, pad = 3 }) {
  const from = Number(start)
  const to = Number(end)
  if (!prefix || !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < from) return []
  const out = []
  for (let n = from; n <= Math.min(to, from + 499); n += 1) {
    out.push(`${prefix}${String(n).padStart(pad, '0')}`)
  }
  return out
}

/** CSV text → "NUMBER, STUDENT_ID" per line. Skips header row if present. */
export async function csvPairsToText(csv) {
  const { default: Papa } = await import('papaparse')
  const { data } = Papa.parse(csv, { skipEmptyLines: true })
  return data
    .map((row) => row.map((c) => String(c ?? '').trim()))
    .filter((row) => row.some(Boolean))
    .filter((row, idx) => {
      if (idx !== 0) return true
      const a = (row[0] ?? '').toLowerCase()
      const b = (row[1] ?? '').toLowerCase()
      return !(/membership|number/.test(a) && /student|id/.test(b))
    })
    .map((row) => (row[1] ? `${row[0]}, ${row[1]}` : row[0]))
    .join('\n')
}

export async function downloadCsv(filename, rows) {
  const { default: Papa } = await import('papaparse')
  const safe = rows.map((r) =>
    Object.fromEntries(
      Object.entries(r).map(([k, v]) => [k, typeof v === 'string' && /^[=+@]/.test(v) ? `'${v}` : v]),
    ),
  )
  const url = URL.createObjectURL(new Blob([Papa.unparse(safe)], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
