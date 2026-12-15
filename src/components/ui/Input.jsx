import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/cn'

export const controlClass =
  'block w-full rounded-md border border-line bg-surface px-3.5 text-[0.95rem] text-navy-900 ' +
  'placeholder:text-muted/65 transition-colors focus-visible:border-glow-500 disabled:bg-navy-100/60 aria-[invalid=true]:border-danger-700'

export function Input({ className, ...props }) {
  return <input className={cn(controlClass, 'h-11', className)} {...props} />
}

export function PasswordInput({ className, ...props }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative">
      <input type={shown ? 'text' : 'password'} className={cn(controlClass, 'h-11 pr-11', className)} {...props} />
      <button
        type="button"
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
        className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-navy-100"
      >
        {shown ? <EyeOff className="size-[1.05rem]" /> : <Eye className="size-[1.05rem]" />}
      </button>
    </div>
  )
}

export function Select({ className, children, ...props }) {
  return <select className={cn(controlClass, 'h-11 pr-8', className)} {...props}>{children}</select>
}

export function Textarea({ className, ...props }) {
  return <textarea className={cn(controlClass, 'min-h-28 py-2.5', className)} {...props} />
}

/** Label + control + hint/error. Pass the control as a render function to receive the wiring props. */
export function Field({ label, hint, error, children, className }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-danger-700">{error}</p>}
    </div>
  )
}

export function Checkbox({ label, hint, className, ...props }) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3', className)}>
      <input type="checkbox" className="mt-1 size-4 shrink-0 rounded border-line accent-glow-500" {...props} />
      <span>
        <span className="text-sm font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
    </label>
  )
}
