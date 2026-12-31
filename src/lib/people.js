// Members are either students/alumni (student ID + batch) or teachers/research assistants (designation).
export const MEMBER_TYPES = [
  { value: 'student', label: 'Student / Alumni' },
  { value: 'teacher', label: 'Teacher / Research Assistant' },
]

export const isTeacher = (p) => p?.member_type === 'teacher'

export const memberTypeLabel = (p) => (isTeacher(p) ? 'Teacher / RA' : 'Student / Alumni')

/** One-line description of a person, e.g. "NSE · Batch 10" or "Lecturer · NSE". */
export const memberSummary = (p) =>
  isTeacher(p)
    ? [p.designation, p.department].filter(Boolean).join(' · ')
    : [p.department, p.batch && `Batch ${p.batch}`].filter(Boolean).join(' · ')
