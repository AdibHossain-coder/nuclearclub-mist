import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Camera, MailCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { validateImage } from '@/lib/storage'
import AuthCard, { FormAlert } from '@/components/auth/AuthCard'
import Turnstile, { captchaEnabled } from '@/components/auth/Turnstile'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import { Field, Input, PasswordInput, Select } from '@/components/ui/Input'
import { MEMBER_TYPES } from '@/lib/people'

const empty = { memberType: 'student', fullName: '', studentId: '', department: '', batch: '', designation: '', email: '', password: '' }

function validate(v, photo) {
  const e = {}
  if (v.fullName.trim().length < 2) e.fullName = 'Enter your full name.'
  if (v.memberType === 'teacher') {
    if (!v.designation.trim()) e.designation = 'Enter your designation, e.g. Lecturer or Research Assistant.'
  } else {
    if (!v.studentId.trim()) e.studentId = 'Enter your student ID.'
    if (!v.batch.trim()) e.batch = 'Enter your batch.'
  }
  if (!v.department.trim()) e.department = 'Enter your department.'
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = 'Enter a valid email address.'
  if (v.password.length < 8) e.password = 'Use at least 8 characters.'
  if (!photo) e.photo = 'Add a clear photo of yourself so the club can verify your application.'
  return e
}

export default function Register() {
  const { signUp, isLoggedIn, loading } = useAuth()
  const [values, setValues] = useState(empty)
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [token, setToken] = useState(null)
  const [resetKey, setResetKey] = useState(0)
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState(null) // email address once the application has been sent
  const picker = useRef(null)
  const uploadedPhotoCache = useRef({ file: null, path: null })

  // preview of the chosen photo (revoked when replaced or on leaving the page)
  useEffect(() => {
    if (!photo) { setPreview(null); return undefined }
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  if (!loading && isLoggedIn && !sentTo) return <Navigate to="/dashboard" replace />

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }))
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }))
  }

  function onPhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = validateImage(file, 10)
    if (problem) { setErrors((x) => ({ ...x, photo: problem })); return }
    setPhoto(file)
    uploadedPhotoCache.current = { file: null, path: null }
    setErrors((x) => ({ ...x, photo: undefined }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setFormError('')
    const found = validate(values, photo)
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    const cachedPath = uploadedPhotoCache.current.file === photo ? uploadedPhotoCache.current.path : null
    const { error, photoPath } = await signUp({
      ...values,
      photoFile: photo,
      existingPhotoPath: cachedPath,
      captchaToken: token,
    })
    if (photoPath) uploadedPhotoCache.current = { file: photo, path: photoPath }
    setBusy(false)
    if (error) {
      setFormError(error)
      setResetKey((k) => k + 1) // captcha tokens are single-use
      return
    }
    setSentTo(values.email.trim())
  }

  if (sentTo) {
    return (
      <AuthCard title="Application sent" wide>
        <title>Application sent — MNEC</title>
        <div role="status" className="text-center">
          <MailCheck className="mx-auto size-10 text-glow-700" aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold">Thanks! We have your membership request.</p>
          <ol className="mx-auto mt-4 max-w-md space-y-2 text-left text-muted">
            <li><strong className="text-navy-900">1.</strong> Open the confirmation link we emailed to <strong>{sentTo}</strong>.</li>
            <li><strong className="text-navy-900">2.</strong> An admin will check your details and photo.</li>
            <li><strong className="text-navy-900">3.</strong> Once you are approved you can log in with your email and password.</li>
          </ol>
          <Button to="/" variant="outline" className="mt-6">Back to home</Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      wide
      title="Apply for membership"
      intro="Students, alumni, teachers and research assistants can all apply. Fill in your details and a photo. Club admins review every application, and you can log in once yours is approved."
      footer={
        <p>
          Already approved?{' '}
          <Link to="/login" className="font-medium text-glow-700 underline underline-offset-4">Log in</Link>
        </p>
      }
    >
      <title>Apply for membership — MNEC</title>
      <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2"><FormAlert>{formError}</FormAlert></div>

        <Field label="Full name" error={errors.fullName} className="sm:col-span-2">
          {(p) => <Input {...p} autoComplete="name" required value={values.fullName} onChange={set('fullName')} />}
        </Field>
        <Field label="I am a" className="sm:col-span-2">
          {(p) => (
            <Select {...p} value={values.memberType} onChange={set('memberType')}>
              {MEMBER_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          )}
        </Field>
        {values.memberType === 'teacher' ? (
          <Field label="Designation" error={errors.designation} className="sm:col-span-2">
            {(p) => <Input {...p} autoComplete="organization-title" required value={values.designation} onChange={set('designation')} placeholder="e.g. Lecturer, Assistant Professor, Research Assistant" />}
          </Field>
        ) : (
          <>
            <Field label="Student ID" error={errors.studentId}>
              {(p) => <Input {...p} autoComplete="off" required value={values.studentId} onChange={set('studentId')} />}
            </Field>
            <Field label="Batch" error={errors.batch}>
              {(p) => <Input {...p} autoComplete="off" required value={values.batch} onChange={set('batch')} />}
            </Field>
          </>
        )}
        <Field label="Department" error={errors.department} className="sm:col-span-2">
          {(p) => <Input {...p} autoComplete="off" required value={values.department} onChange={set('department')} placeholder="e.g. Nuclear Science and Engineering" />}
        </Field>

        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium">Photo</p>
          <div className="flex items-center gap-4">
            <Avatar src={preview} name={photo ? values.fullName || 'Photo' : null} className="size-20" />
            <div>
              <Button variant="outline" size="sm" onClick={() => picker.current?.click()}>
                <Camera className="size-4" aria-hidden="true" />{photo ? 'Choose a different photo' : 'Choose a photo'}
              </Button>
              <p className="mt-1.5 text-sm text-muted">A clear photo of your face. JPG, PNG or WebP.</p>
            </div>
          </div>
          <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={onPhoto} />
          {errors.photo && <p role="alert" className="mt-1.5 text-sm text-danger-700">{errors.photo}</p>}
        </div>

        <Field label="Email" error={errors.email} className="sm:col-span-2">
          {(p) => <Input {...p} type="email" autoComplete="email" required value={values.email} onChange={set('email')} />}
        </Field>
        <Field label="Password" hint="At least 8 characters. You will log in with this once you are approved." error={errors.password} className="sm:col-span-2">
          {(p) => <PasswordInput {...p} autoComplete="new-password" required value={values.password} onChange={set('password')} />}
        </Field>

        <div className="sm:col-span-2"><Turnstile onToken={setToken} resetKey={resetKey} /></div>

        <Button type="submit" disabled={busy || (captchaEnabled && !token)} className="w-full sm:col-span-2">
          {busy ? 'Sending your application…' : 'Send application'}
        </Button>
      </form>
    </AuthCard>
  )
}
