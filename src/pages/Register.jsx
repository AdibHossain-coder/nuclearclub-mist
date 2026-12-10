import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { club } from '@/lib/club'
import { useAuth } from '@/context/AuthContext'
import AuthCard, { FormAlert } from '@/components/auth/AuthCard'
import Turnstile, { captchaEnabled } from '@/components/auth/Turnstile'
import Button from '@/components/ui/Button'
import { Field, Input, PasswordInput } from '@/components/ui/Input'

const empty = { fullName: '', email: '', password: '', studentId: '', batch: '', membershipNumber: '' }

function validate(v) {
  const e = {}
  if (v.fullName.trim().length < 2) e.fullName = 'Enter your full name.'
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = 'Enter a valid email address.'
  if (v.password.length < 8) e.password = 'Use at least 8 characters.'
  if (!v.studentId.trim()) e.studentId = 'Enter your student ID.'
  if (!v.batch.trim()) e.batch = 'Enter your batch.'
  if (!v.membershipNumber.trim()) e.membershipNumber = 'Enter the number from your MNEC membership slip.'
  return e
}

export default function Register() {
  const { signUp, isLoggedIn, loading } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [token, setToken] = useState(null)
  const [resetKey, setResetKey] = useState(0)
  const [busy, setBusy] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState(null) // email address once the signup succeeded

  if (!loading && isLoggedIn && !confirmEmail) return <Navigate to="/dashboard" replace />

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }))
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setFormError('')
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    const { error, needsConfirmation } = await signUp({ ...values, captchaToken: token })
    setBusy(false)

    if (error) {
      if (/student id|not assigned to your student/i.test(error)) {
        setErrors({ studentId: 'This membership number does not match your student ID.' })
      } else if (/membership number/i.test(error)) {
        setErrors({ membershipNumber: error })
      } else {
        setFormError(error)
      }
      setResetKey((k) => k + 1)
      return
    }
    if (needsConfirmation) setConfirmEmail(values.email.trim())
    else navigate('/dashboard', { replace: true })
  }

  if (confirmEmail) {
    return (
      <AuthCard title="Confirm your email" wide>
        <title>Confirm your email — MNEC</title>
        <div role="status" className="text-center">
          <MailCheck className="mx-auto size-10 text-glow-700" aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold">Your membership number has been registered</p>
          <p className="mt-2 text-muted">
            We sent a confirmation link to <strong>{confirmEmail}</strong>. Open it to activate your account, then log in.
          </p>
          <Button to="/login" className="mt-6">Go to login</Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      wide
      title="Register as a member"
      intro="Members register offline with the club first and receive an official MNEC membership number. Use that number here to create your account."
      footer={
        <>
          <p>
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-glow-700 underline underline-offset-4">Log in</Link>
          </p>
          <p className="mt-2">
            No membership number yet? Contact the club at{' '}
            <a href={`mailto:${club.email}`} className="font-medium text-glow-700 underline underline-offset-4">{club.email}</a>.
          </p>
        </>
      }
    >
      <title>Register — MNEC</title>
      <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2"><FormAlert>{formError}</FormAlert></div>

        <Field label="Membership number" hint="For example MNEC-2026-001" error={errors.membershipNumber} className="sm:col-span-2">
          {(p) => (
            <Input
              {...p}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
              value={values.membershipNumber}
              onChange={set('membershipNumber')}
              className="font-mono uppercase"
            />
          )}
        </Field>

        <Field label="Full name" error={errors.fullName} className="sm:col-span-2">
          {(p) => <Input {...p} autoComplete="name" required value={values.fullName} onChange={set('fullName')} />}
        </Field>

        <Field label="Student ID" error={errors.studentId}>
          {(p) => <Input {...p} autoComplete="off" required value={values.studentId} onChange={set('studentId')} />}
        </Field>
        <Field label="Batch" error={errors.batch}>
          {(p) => <Input {...p} autoComplete="off" required value={values.batch} onChange={set('batch')} />}
        </Field>

        <Field label="Email" error={errors.email} className="sm:col-span-2">
          {(p) => <Input {...p} type="email" autoComplete="email" required value={values.email} onChange={set('email')} />}
        </Field>
        <Field label="Password" hint="At least 8 characters." error={errors.password} className="sm:col-span-2">
          {(p) => <PasswordInput {...p} autoComplete="new-password" required value={values.password} onChange={set('password')} />}
        </Field>

        <div className="sm:col-span-2"><Turnstile onToken={setToken} resetKey={resetKey} /></div>

        <Button type="submit" disabled={busy || (captchaEnabled && !token)} className="w-full sm:col-span-2">
          {busy ? 'Creating your account…' : 'Create account'}
        </Button>
      </form>
    </AuthCard>
  )
}
