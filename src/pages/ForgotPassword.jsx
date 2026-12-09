import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthCard, { FormAlert } from '@/components/auth/AuthCard'
import Turnstile, { captchaEnabled } from '@/components/auth/Turnstile'
import Button from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Input'

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [token, setToken] = useState(null)
  const [resetKey, setResetKey] = useState(0)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error: err } = await sendPasswordReset(email, token)
    setBusy(false)
    if (err) { setError(err); setResetKey((k) => k + 1); return }
    setSent(true)
  }

  return (
    <AuthCard
      title="Reset your password"
      intro="Enter the email you registered with and we'll send a link to choose a new password."
      footer={<Link to="/login" className="font-medium text-glow-700 underline underline-offset-4">Back to login</Link>}
    >
      <title>Reset password — MNEC</title>
      {sent ? (
        <div role="status" className="text-center">
          <MailCheck className="mx-auto size-10 text-glow-700" aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold">Check your inbox</p>
          <p className="mt-2 text-muted">
            If an account exists for <strong>{email}</strong>, a reset link is on its way. It can take a few minutes.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-5" noValidate>
          <FormAlert>{error}</FormAlert>
          <Field label="Email">
            {(p) => <Input {...p} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Field>
          <Turnstile onToken={setToken} resetKey={resetKey} />
          <Button type="submit" disabled={busy || !email || (captchaEnabled && !token)} className="w-full">
            {busy ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
