import { useMemo, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { MAX_TAGS, normalizeTag, tagLabel } from '@/lib/tags'
import { Input } from '@/components/ui/Input'

/**
 * Pick several tags from suggestions or type a new one (Enter or comma adds it).
 * `id`, `aria-describedby` and `aria-invalid` come from <Field>.
 */
export default function TagPicker({ value, onChange, suggestions = [], max = MAX_TAGS, ...inputProps }) {
  const [text, setText] = useState('')
  const typed = normalizeTag(text)
  const full = value.length >= max

  const add = (tag) => {
    const t = normalizeTag(tag)
    if (!t || value.includes(t) || value.length >= max) return
    onChange([...value, t])
    setText('')
  }
  const remove = (tag) => onChange(value.filter((t) => t !== tag))

  const matches = useMemo(() => {
    const pool = suggestions.filter((t) => !value.includes(t))
    const list = typed ? pool.filter((t) => t.includes(typed)) : pool
    return list.slice(0, 12)
  }, [suggestions, value, typed])

  const canCreate = typed && !value.includes(typed) && !suggestions.includes(typed)

  function onKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (typed) add(typed)
    } else if (e.key === 'Backspace' && !text && value.length) {
      remove(value[value.length - 1])
    }
  }

  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Selected tags">
          {value.map((t) => (
            <li key={t}>
              <button
                type="button"
                onClick={() => remove(t)}
                aria-label={`Remove tag ${tagLabel(t)}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-fill py-1 pl-3 pr-2 text-sm font-medium text-on-fill hover:bg-fill-hover"
              >
                {tagLabel(t)}
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Input
        {...inputProps}
        value={text}
        onChange={(e) => setText(e.target.value.replace(/,/g, ''))}
        onKeyDown={onKeyDown}
        disabled={full}
        maxLength={40}
        autoComplete="off"
        placeholder={full ? `You can add up to ${max} tags` : 'Search tags, or type a new one and press Enter'}
      />

      {(matches.length > 0 || canCreate) && !full && (
        <ul className="flex flex-wrap gap-2" aria-label="Suggested tags">
          {canCreate && (
            <li>
              <button type="button" onClick={() => add(typed)} className={cn(chip, 'border-glow-500 text-glow-700')}>
                <Plus className="size-3.5" aria-hidden="true" />Create “{tagLabel(typed)}”
              </button>
            </li>
          )}
          {matches.map((t) => (
            <li key={t}>
              <button type="button" onClick={() => add(t)} className={chip}>
                <Plus className="size-3.5" aria-hidden="true" />{tagLabel(t)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const chip =
  'inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-sm text-navy-800 transition-colors hover:border-glow-500 hover:text-glow-700'
