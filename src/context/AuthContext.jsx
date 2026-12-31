import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { uploadMemberPhoto } from '@/lib/storage'

const AuthContext = createContext(null)

const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')

/** Shown on the login page when an account exists but is not (or no longer) approved. */
const STATUS_NOTICE = {
  pending: 'Your membership request is still waiting for approval. You will be able to log in once an admin approves it.',
  rejected: 'Your membership request was not approved. Contact the club if you think this is a mistake.',
  suspended: 'Your membership is currently suspended. Contact the club for details.',
}

/** Turn Supabase / trigger errors into messages a member can act on. */
function friendlyAuthError(error) {
  const msg = error?.message ?? ''
  if (/invalid login credentials/i.test(msg)) return 'Email or password is incorrect.'
  if (/email not confirmed/i.test(msg)) return 'Confirm your email first — check your inbox for the link.'
  if (/banned/i.test(msg)) {
    return 'Your membership has not been approved yet (or it is suspended). You can log in as soon as an admin approves your request.'
  }
  if (/already registered|already been registered/i.test(msg)) return 'An account with this email already exists. Try logging in.'
  if (/password should be at least/i.test(msg)) return msg
  if (/database error saving new user/i.test(msg)) {
    return "We couldn't submit your request. If you have already applied, please wait for approval. Otherwise check that your student ID is correct and has not been registered before."
  }
  if (/captcha/i.test(msg)) return 'Please complete the security check and try again.'
  if (/same password|different from the old/i.test(msg)) return 'Choose a password you have not used before.'
  if (/rate limit|too many/i.test(msg)) return 'Too many attempts. Wait a minute and try again.'
  return msg || 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [profileFor, setProfileFor] = useState(null) // user id whose profile fetch has finished
  const [accessNotice, setAccessNotice] = useState('')

  // 1. Track the Supabase session.
  //    Do not call Supabase from inside this callback (it can deadlock); the
  //    profile is loaded by the effect below instead.
  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setSessionLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setSessionLoading(false)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // 2. Load the profile whenever the signed-in user changes. Only APPROVED accounts may stay
  //    signed in: Supabase Auth already refuses their login, and this is the second lock.
  const userId = session?.user?.id ?? null
  const loadProfile = useCallback(async (id) => {
    if (!id) { setProfile(null); setProfileFor(null); return }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
    if (error) console.error('[MNEC] could not load profile', error)
    if (data && data.status !== 'approved') {
      setAccessNotice(STATUS_NOTICE[data.status] ?? STATUS_NOTICE.pending)
      await supabase.auth.signOut()
      setSession(null)
      setProfile(null)
      setProfileFor(null)
      return
    }
    setProfile(data ?? null)
    setProfileFor(id)
  }, [])

  useEffect(() => { loadProfile(userId) }, [userId, loadProfile])

  // ---- actions ---------------------------------------------------------
  const signIn = useCallback(async (email, password, captchaToken) => {
    setAccessNotice('')
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
      options: captchaToken ? { captchaToken } : undefined,
    })
    return { error: error ? friendlyAuthError(error) : null }
  }, [])

  /** Sends the reset e-mail. Always reports success so the form cannot be used to probe which e-mails exist. */
  const sendPasswordReset = useCallback(async (email, captchaToken) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${SITE_URL}/reset-password`,
      captchaToken,
    })
    if (error && /rate limit|too many|captcha/i.test(error.message)) return { error: friendlyAuthError(error) }
    return { error: null }
  }, [])

  /** Used on /reset-password, where the e-mail link has already signed the user in temporarily. */
  const updatePassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password })
    return { error: error ? friendlyAuthError(error) : null }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
    setProfileFor(null)
  }, [])

  /**
   * Apply for membership. The photo is uploaded first (applicants are not logged in yet), then the
   * account is created with the details. The database stores them as a PENDING request that admins
   * review; the account cannot log in until it is approved.
   */
  const signUp = useCallback(async ({ memberType, fullName, studentId, department, batch, designation, email, password, photoFile, existingPhotoPath, captchaToken }) => {
    let photoPath = existingPhotoPath
    if (!photoPath) {
      try {
        photoPath = await uploadMemberPhoto(photoFile)
      } catch (err) {
        console.error('[MNEC] photo upload failed', err)
        return { error: 'We could not upload your photo. Check your connection and try again.', needsConfirmation: false, photoPath: null }
      }
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${SITE_URL}/email-confirmed`,
        captchaToken,
        data: {
          full_name: fullName.trim(),
          member_type: memberType === 'teacher' ? 'teacher' : 'student',
          student_id: memberType === 'teacher' ? '' : studentId.trim(),
          department: department.trim(),
          batch: memberType === 'teacher' ? '' : batch.trim(),
          designation: memberType === 'teacher' ? (designation || '').trim() : '',
          photo_path: photoPath,
        },
      },
    })
    if (error) return { error: friendlyAuthError(error), needsConfirmation: false, photoPath }

    // With email confirmation switched off Supabase may hand back a session: an applicant must not stay logged in.
    if (data.session) {
      await supabase.auth.signOut()
      setAccessNotice('')
    }
    return { error: null, needsConfirmation: !data.session, photoPath }
  }, [])

  const value = useMemo(() => {
    const status = profile?.status ?? null
    const isMember = status === 'approved'
    const isAdmin = isMember && profile?.role === 'admin'
    return {
      session,
      user: session?.user ?? null,
      profile,
      status,
      role: profile?.role ?? null,
      isLoggedIn: Boolean(session),
      isMember,                                   // approved members and admins
      isAdmin,
      isSuperAdmin: isAdmin && Boolean(profile?.is_super_admin),
      accessNotice,
      clearAccessNotice: () => setAccessNotice(''),
      // true until we know both who the user is and what their profile says
      loading: sessionLoading || (userId !== null && profileFor !== userId),
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
      updatePassword,
      refreshProfile: () => loadProfile(userId),
    }
  }, [session, profile, sessionLoading, profileFor, userId, accessNotice, signIn, signUp, signOut, sendPasswordReset, updatePassword, loadProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
