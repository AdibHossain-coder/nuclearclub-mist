import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, MailWarning } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { landing } from '@/lib/landing'
import AuthCard, { FormAlert } from '@/components/auth/AuthCard'
import Button from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Input'

const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')

function ResendForm() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState({ busy: false, done: false, error: '' })

  async function onSubmit(e) {
    e.preventDefault()
    setState({ busy: true, done: false, error: '' })
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: `${SITE_URL}/email-confirmed` },
    })
    setState(error
      ? { busy: false, done: false, error: 'We could not send a new link just now. Wait a minute and try again.' }
      : { busy: false, done: true, error: '' })
  }

  if (state.done) return <FormAlert tone="ok">If that address has an unconfirmed application, a new link is on its way. Check your inbox and spam folder.</FormAlert>
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormAlert>{state.error}</FormAlert>
      <Field label="Email you registered with">
        {(a) => <Input {...a} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <Button type="submit" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send a new link'}</Button>
    </form>
  )
}

/** Where the link in the sign-up confirmation email lands. */
export default function EmailConfirmed() {
  const failed = Boolean(landing.error)

  if (failed) {
    return (
      <AuthCard title="That link did not work" intro="Confirmation links expire after a while and can only be used once.">
        <div className="mb-5 flex items-start gap-3 text-sm text-muted">
          <MailWarning className="mt-0.5 size-5 shrink-0 text-danger-700" aria-hidden="true" />
          <p>If you already confirmed your email, there is nothing more to do: just wait for an admin to review your application. Otherwise, ask for a fresh link below.</p>
        </div>
        <ResendForm />
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Email confirmed"
      intro="Thank you. Your email address is now verified."
      footer={<>Not approved yet? You will be able to <Link to="/login" className="font-medium text-glow-700 underline underline-offset-2">log in</Link> as soon as an admin approves your application.</>}
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-ok-700" aria-hidden="true" />
        <div>
          <p className="font-medium text-navy-900">Your application is now with the club admins.</p>
          <p className="mt-1 text-sm text-muted">There is nothing else you need to do. Once an admin approves it, log in with the email and password you chose.</p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button to="/">Back to home</Button>
        <Button to="/login" variant="outline">Log in</Button>
      </div>
    </AuthCard>
  )
}
