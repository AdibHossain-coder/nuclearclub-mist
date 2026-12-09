import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import AuthCard, { FormAlert } from '@/components/auth/AuthCard'
import Turnstile, { captchaEnabled } from '@/components/auth/Turnstile'
import Button from '@/components/ui/Button'
import { Field, Input, PasswordInput } from '@/components/ui/Input'

/** Only follow in-app paths so a crafted link can't redirect members to another site. */
const safePath = (p) => (typeof p === 'string' && p.startsWith('/') && !p.startsWith('//') ? p : '/dashboard')

export default function Login() {
  const { signIn, isLoggedIn, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = safePath(location.state?.from)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState(null)
  const [resetKey, setResetKey] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && isLoggedIn) return <Navigate to={from} replace />

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error: err } = await signIn(email, password, token)
    setBusy(false)
    if (err) {
      setError(err)
      setResetKey((k) => k + 1) // captcha tokens are single-use
      return
    }
    navigate(from, { replace: true })
  }

  return (
    <AuthCard
      title="Member login"
      intro="Log in with the email and password you registered with."
      footer={
        <p>
          Not registered yet?{' '}
          <Link to="/register" className="font-medium text-glow-700 underline underline-offset-4">Register with your membership number</Link>
        </p>
      }
    >
      <title>Member login — MNEC</title>
      <form onSubmit={onSubmit} className="grid gap-5" noValidate>
        <FormAlert>{error}</FormAlert>
        <Field label="Email">
          {(p) => <Input {...p} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label="Password">
          {(p) => <PasswordInput {...p} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        <p className="-mt-2 text-sm">
          <Link to="/forgot-password" className="font-medium text-glow-700 underline underline-offset-4">Forgot your password?</Link>
        </p>
        <Turnstile onToken={setToken} resetKey={resetKey} />
        <Button type="submit" disabled={busy || !email || !password || (captchaEnabled && !token)} className="w-full">
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthCard>
  )
}
