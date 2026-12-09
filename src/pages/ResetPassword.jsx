import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import AuthCard, { FormAlert } from '@/components/auth/AuthCard'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import { Field, PasswordInput } from '@/components/ui/Input'

export default function ResetPassword() {
  const { isLoggedIn, loading, updatePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Use at least 8 characters.')
    if (password !== confirm) return setError('The two passwords do not match.')
    setBusy(true)
    const { error: err } = await updatePassword(password)
    setBusy(false)
    if (err) return setError(err)
    navigate('/dashboard', { replace: true })
    return undefined
  }

  return (
    <AuthCard title="Choose a new password">
      <title>New password — MNEC</title>
      {loading ? (
        <div className="grid place-items-center py-6"><Spinner /></div>
      ) : !isLoggedIn ? (
        <div>
          <p className="font-semibold">This reset link has expired or was already used.</p>
          <p className="mt-2 text-muted">Request a new one and use it within an hour.</p>
          <Button to="/forgot-password" className="mt-5">Send a new link</Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-5" noValidate>
          <FormAlert>{error}</FormAlert>
          <Field label="New password" hint="At least 8 characters.">
            {(p) => <PasswordInput {...p} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
          </Field>
          <Field label="Confirm new password">
            {(p) => <PasswordInput {...p} autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
          </Field>
          <Button type="submit" disabled={busy} className="w-full">{busy ? 'Saving…' : 'Save password'}</Button>
          <p className="text-center text-sm"><Link to="/dashboard" className="text-muted underline underline-offset-4">Skip for now</Link></p>
        </form>
      )}
    </AuthCard>
  )
}
