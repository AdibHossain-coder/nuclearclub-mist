import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, CircleCheck, Hourglass, Pencil } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { removeMemberPhoto, uploadMemberPhoto, validateImage } from '@/lib/storage'
import { formatDate } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import { FormAlert } from '@/components/auth/AuthCard'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import { Field, Input, Textarea } from '@/components/ui/Input'
import MemberAvatar from '@/components/ui/MemberAvatar'
import { isTeacher, memberSummary } from '@/lib/people'

const FIELDS_STUDENT = [
  ['full_name', 'Full name'],
  ['student_id', 'Student ID'],
  ['department', 'Department'],
  ['batch', 'Batch'],
]
const FIELDS_TEACHER = [
  ['full_name', 'Full name'],
  ['designation', 'Designation'],
  ['department', 'Department'],
]
const LABEL = Object.fromEntries([...FIELDS_STUDENT, ...FIELDS_TEACHER])

function Section({ title, children, hint }) {
  return (
    <section className="border-t border-line py-8">
      <h2 className="text-2xl">{title}</h2>
      {hint && <p className="mt-1 max-w-2xl text-muted">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

/** About: anyone approved can change this freely, no review. */
function AboutEditor({ profile, onSaved }) {
  const [about, setAbout] = useState(profile.about ?? '')
  const [state, setState] = useState({ busy: false, msg: '', error: '' })
  const dirty = about !== (profile.about ?? '')

  async function save(e) {
    e.preventDefault()
    setState({ busy: true, msg: '', error: '' })
    const { error } = await supabase.from('profiles').update({ about: about.trim() || null }).eq('id', profile.id)
    if (error) return setState({ busy: false, msg: '', error: 'Could not save. Please try again.' })
    await onSaved()
    setState({ busy: false, msg: 'Saved.', error: '' })
    return undefined
  }

  return (
    <form onSubmit={save} className="grid max-w-2xl gap-3">
      <Field label="About you" hint={`${about.length}/1000 — a few lines about your interests or work. You can change this any time.`}>
        {(p) => (
          <Textarea
            {...p}
            maxLength={1000}
            className="min-h-32"
            placeholder="Tell other members about yourself…"
            value={about}
            onChange={(e) => { setAbout(e.target.value); setState((s) => ({ ...s, msg: '' })) }}
          />
        )}
      </Field>
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={state.busy || !dirty}>{state.busy ? 'Saving…' : 'Save about'}</Button>
        {state.msg && <span role="status" className="text-sm text-ok-700">{state.msg}</span>}
      </div>
    </form>
  )
}

/** Name / student ID / department / batch (students) or designation (teachers). Members send a request; admins edit directly. */
function DetailsEditor({ profile, isAdmin, onSaved }) {
  const FIELDS = isTeacher(profile) ? FIELDS_TEACHER : FIELDS_STUDENT
  const requestQuery = useQuery(
    () => supabase.from('profile_change_requests').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(1),
    [profile.id, profile.full_name, profile.student_id, profile.department, profile.batch, profile.designation],
  )
  const last = requestQuery.data?.[0]
  const pending = last?.status === 'pending' ? last : null

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [state, setState] = useState({ busy: false, error: '', notice: '' })

  const start = () => {
    setForm(Object.fromEntries(FIELDS.map(([k]) => [k, profile[k] ?? ''])))
    setState({ busy: false, error: '', notice: '' })
    setEditing(true)
  }
  const changed = Object.fromEntries(FIELDS.map(([k]) => [k, (form[k] ?? '').trim()]).filter(([k, v]) => v !== (profile[k] ?? '')))

  async function submit(e) {
    e.preventDefault()
    if (Object.keys(changed).length === 0) return setState({ busy: false, error: 'You have not changed anything.', notice: '' })
    if (Object.values(changed).some((v) => !v)) return setState({ busy: false, error: 'Fields cannot be empty.', notice: '' })
    setState({ busy: true, error: '', notice: '' })

    if (isAdmin) {
      const { error } = await supabase.from('profiles').update(changed).eq('id', profile.id)
      if (error) return setState({ busy: false, error: error.code === '23505' ? 'That student ID is already registered.' : 'Could not save. Please try again.', notice: '' })
      await onSaved()
      setEditing(false)
      return setState({ busy: false, error: '', notice: 'Your details were updated.' })
    }

    const { error } = await supabase.rpc('request_profile_change', { p_changes: changed })
    if (error) return setState({ busy: false, error: /already registered/i.test(error.message) ? 'That student ID is already registered.' : 'Could not send your request. Please try again.', notice: '' })
    requestQuery.refetch()
    setEditing(false)
    return setState({ busy: false, error: '', notice: 'Request sent. An admin will review it and your details will change once it is approved.' })
  }

  async function cancel() {
    await supabase.rpc('cancel_profile_change')
    requestQuery.refetch()
    setState({ busy: false, error: '', notice: 'Your request was withdrawn.' })
  }

  return (
    <div className="max-w-2xl">
      {!editing ? (
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[9rem_1fr]">
          {[...FIELDS, ['email', 'Email']].map(([k, label]) => (
            <div key={k} className="contents">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-medium">{profile[k] || '—'}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
          {FIELDS.map(([k, label]) => (
            <Field key={k} label={label} className={k === 'full_name' || k === 'department' ? 'sm:col-span-2' : ''}>
              {(p) => <Input {...p} value={form[k] ?? ''} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />}
            </Field>
          ))}
          <div className="sm:col-span-2">
            {!isAdmin && (
              <p className="mb-3 flex gap-2 text-sm text-muted">
                <Hourglass className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                These details are verified by the club, so a change only takes effect after an admin approves it.
              </p>
            )}
            {state.error && <FormAlert>{state.error}</FormAlert>}
          </div>
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" disabled={state.busy}>{state.busy ? 'Saving…' : isAdmin ? 'Save changes' : 'Send for approval'}</Button>
            <Button variant="ghost" onClick={() => setEditing(false)} disabled={state.busy}>Cancel</Button>
          </div>
        </form>
      )}

      {!editing && (
        <Button variant="outline" size="sm" className="mt-5" onClick={start}>
          <Pencil className="size-4" aria-hidden="true" />Edit details
        </Button>
      )}
      <p className="mt-3 text-sm text-muted">
        To change your login email, contact a club admin.
      </p>

      {state.notice && <div className="mt-4"><FormAlert tone="ok">{state.notice}</FormAlert></div>}

      {pending && (
        <div className="mt-6 rounded-md border border-fuel-500/40 bg-fuel-100 p-4 text-fuel-700">
          <p className="flex items-center gap-2 font-semibold"><Hourglass className="size-4" aria-hidden="true" />Waiting for admin approval</p>
          <ul className="mt-2 space-y-1 text-sm">
            {Object.entries(pending.changes).map(([k, v]) => (
              <li key={k}>{LABEL[k]}: <span className="line-through opacity-70">{pending.previous[k]}</span> → <strong>{v}</strong></li>
            ))}
          </ul>
          <Button size="sm" variant="outline" className="mt-3" onClick={cancel}>Withdraw request</Button>
        </div>
      )}
      {last?.status === 'rejected' && (
        <div className="mt-6 rounded-md border border-danger-700/25 bg-danger-100 p-4 text-sm text-danger-700">
          <p className="font-semibold">Your last change request ({formatDate(last.reviewed_at)}) was declined</p>
          {last.review_note && <p className="mt-1">{last.review_note}</p>}
        </div>
      )}
    </div>
  )
}

/** Photo: changing it needs no approval. */
function PhotoEditor({ profile, onSaved }) {
  const picker = useRef(null)
  const [state, setState] = useState({ busy: false, error: '', msg: '' })

  async function pick(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = validateImage(file, 10)
    if (problem) return setState({ busy: false, error: problem, msg: '' })
    setState({ busy: true, error: '', msg: '' })
    try {
      const path = await uploadMemberPhoto(file)
      // delete the old file while the profile still points at it (that is what allows the delete),
      // then switch the profile to the new one
      if (profile.photo_path) { try { await removeMemberPhoto(profile.photo_path) } catch { /* leftover file is harmless */ } }
      const { error } = await supabase.from('profiles').update({ photo_path: path }).eq('id', profile.id)
      if (error) throw error
      await onSaved()
      setState({ busy: false, error: '', msg: 'Photo updated.' })
    } catch {
      setState({ busy: false, error: 'Could not update your photo. Please try again.', msg: '' })
    }
    return undefined
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <MemberAvatar path={profile.photo_path} name={profile.full_name} className="size-28" />
      <div>
        <Button variant="outline" size="sm" onClick={() => picker.current?.click()} disabled={state.busy}>
          <Camera className="size-4" aria-hidden="true" />{state.busy ? 'Uploading…' : 'Change photo'}
        </Button>
        <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={pick} />
        {state.error && <p role="alert" className="mt-2 text-sm text-danger-700">{state.error}</p>}
        {state.msg && <p role="status" className="mt-2 flex items-center gap-1.5 text-sm text-ok-700"><CircleCheck className="size-4" aria-hidden="true" />{state.msg}</p>}
      </div>
    </div>
  )
}

export default function Profile() {
  const { profile, isAdmin, isSuperAdmin, refreshProfile } = useAuth()
  if (!profile) return null

  return (
    <>
      <title>My profile — MNEC</title>
      <header className="border-b border-line bg-surface">
        <Container className="py-10 sm:py-12">
          <Link to="/dashboard" className="text-sm font-medium text-glow-700 hover:text-navy-900">Back to dashboard</Link>
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <MemberAvatar path={profile.photo_path} name={profile.full_name} className="size-20" />
            <div>
              <h1 className="text-3xl sm:text-4xl">{profile.full_name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                {isSuperAdmin ? <Badge tone="dark">Super admin</Badge> : <Badge tone={isAdmin ? 'dark' : 'glow'}>{isAdmin ? 'Admin' : 'Member'}</Badge>}
                <span>{memberSummary(profile)}</span>
              </p>
            </div>
          </div>
        </Container>
      </header>

      <Container size="narrow" className="pb-16">
        <Section title="Photo" hint="Changing your photo takes effect immediately.">
          <PhotoEditor profile={profile} onSaved={refreshProfile} />
        </Section>
        <Section title="About" hint="Add whatever you want other members to know. No approval needed.">
          <AboutEditor profile={profile} onSaved={refreshProfile} />
        </Section>
        <Section
          title="Details"
          hint={isAdmin ? 'As an admin you can edit your own details directly.' : isTeacher(profile) ? 'Your name, designation and department are verified by the club. Edits are sent to an admin for approval.' : 'Your name, student ID, department and batch are verified by the club. Edits are sent to an admin for approval.'}
        >
          <DetailsEditor profile={profile} isAdmin={isAdmin} onSaved={refreshProfile} />
        </Section>
      </Container>
    </>
  )
}
