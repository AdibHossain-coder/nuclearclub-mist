import { useRef, useState } from 'react'
import { Bold, Code, Heading2, Italic, Link as LinkIcon, List, ListOrdered, Quote, Sigma } from 'lucide-react'
import { cn } from '@/lib/cn'
import { controlClass } from '@/components/ui/Input'
import Markdown from '@/components/ui/Markdown'

// [label, icon, before, after, placeholder, linePrefix?]
const TOOLS = [
  ['Bold', Bold, '**', '**', 'bold text'],
  ['Italic', Italic, '*', '*', 'italic text'],
  ['Heading', Heading2, '## ', '', 'Section heading', true],
  ['Quote', Quote, '> ', '', 'Quoted text', true],
  ['Bulleted list', List, '- ', '', 'List item', true],
  ['Numbered list', ListOrdered, '1. ', '', 'List item', true],
  ['Code', Code, '`', '`', 'code'],
  ['Equation', Sigma, '$', '$', 'E = mc^2'],
  ['Link', LinkIcon, '[', '](https://)', 'link text'],
]

/** Markdown textarea with a formatting toolbar and a Write / Preview toggle. */
export default function MarkdownEditor({ id, value, onChange, describedBy, invalid, minHeight = 'min-h-[22rem]' }) {
  const ref = useRef(null)
  const [tab, setTab] = useState('write')

  function apply([, , before, after, placeholder, line]) {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const selected = value.slice(s, e) || placeholder
    let start = s
    // line-level formats (headings, lists, quotes) start on their own line
    if (line && s > 0 && value[s - 1] !== '\n') { before = `\n${before}`; start += 1 }
    const next = value.slice(0, s) + before + selected + after + value.slice(e)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      const from = start + (before.startsWith('\n') ? before.length - 1 : before.length)
      el.setSelectionRange(from, from + selected.length)
    })
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-md border border-b-0 border-navy-900/25 bg-navy-100/60 px-2 py-1.5">
        <div role="toolbar" aria-label="Formatting" className={cn('flex flex-wrap gap-0.5', tab === 'preview' && 'pointer-events-none opacity-40')}>
          {TOOLS.map((t) => {
            const Icon = t[1]
            return (
              <button
                key={t[0]}
                type="button"
                title={t[0]}
                aria-label={t[0]}
                tabIndex={tab === 'preview' ? -1 : 0}
                onClick={() => apply(t)}
                className="grid size-9 place-items-center rounded text-navy-800 hover:bg-surface"
              >
                <Icon className="size-[1.05rem]" />
              </button>
            )
          })}
        </div>
        <div role="tablist" aria-label="Editor mode" className="flex rounded-md bg-surface p-0.5 text-sm font-medium">
          {['write', 'preview'].map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn('rounded px-3 py-1.5 capitalize', tab === t ? 'bg-fill text-on-fill' : 'text-navy-800 hover:bg-navy-100')}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'write' ? (
        <textarea
          ref={ref}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          spellCheck
          placeholder="Write in Markdown. Use ## for headings, - for lists, [text](https://…) for links, and $E = mc^2$ for equations ($$ … $$ for a display equation)."
          className={cn(controlClass, 'rounded-t-none py-3 font-mono text-sm leading-relaxed', minHeight)}
        />
      ) : (
        <div className={cn('rounded-b-md border border-navy-900/25 bg-surface p-5', minHeight)}>
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-muted">Nothing to preview yet.</p>}
        </div>
      )}
    </div>
  )
}
