import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'

const AuthContext = createContext(null)

const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')

/** Turn Supabase / trigger errors into messages a member can act on. */
function friendlyAuthError(error) {
  const msg = error?.message ?? ''
  if (/invalid login credentials/i.test(msg)) return 'Email or password is incorrect.'
  if (/email not confirmed/i.test(msg)) return 'Confirm your email first — check your inbox for the link.'
  if (/already registered|already been registered/i.test(msg)) return 'An account with this email already exists. Try logging in.'
  if (/password should be at least/i.test(msg)) return msg
  if (/database error saving new user/i.test(msg)) {
    return 'Registration was rejected. Check that your membership number matches your student ID and has not been used.'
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

  // 2. Load the member profile whenever the signed-in user changes.
  const userId = session?.user?.id ?? null
  const loadProfile = useCallback(async (id) => {
    if (!id) { setProfile(null); setProfileFor(null); return }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
    if (error) console.error('[MNEC] could not load profile', error)
    setProfile(data ?? null)
    setProfileFor(id)
  }, [])

  useEffect(() => { loadProfile(userId) }, [userId, loadProfile])

  // ---- actions ---------------------------------------------------------
  const signIn = useCallback(async (email, password, captchaToken) => {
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
   * Register with an offline membership number assigned to the student ID.
   * 1) Pre-check for a friendly error  2) sign up; the database trigger is the real gate.
   * Resolves to { error, needsConfirmation }.
   */
  const signUp = useCallback(async ({ fullName, email, password, studentId, batch, membershipNumber, captchaToken }) => {
    const number = membershipNumber.trim().toUpperCase()
    const cleanStudentId = studentId.trim()

    const { data: available, error: checkError } = await supabase.rpc('check_membership_number', {
      p_number: number,
      p_student_id: cleanStudentId.toUpperCase(),
    })
    if (checkError) return { error: friendlyAuthError(checkError), needsConfirmation: false }
    if (!available) {
      return {
        error: 'That membership number is invalid, already claimed, or does not match your student ID.',
        needsConfirmation: false,
      }
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${SITE_URL}/login`,
        captchaToken,
        data: {
          full_name: fullName.trim(),
          student_id: cleanStudentId,
          batch: batch.trim(),
          membership_number: number,
        },
      },
    })
    if (error) return { error: friendlyAuthError(error), needsConfirmation: false }
    return { error: null, needsConfirmation: !data.session }
  }, [])

  const value = useMemo(() => {
    const role = profile?.role ?? 'public'
    return {
      session,
      user: session?.user ?? null,
      profile,
      role,
      isLoggedIn: Boolean(session),
      isMember: role === 'member' || role === 'admin',
      isAdmin: role === 'admin',
      // true until we know both who the user is and what role they have
      loading: sessionLoading || (userId !== null && profileFor !== userId),
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
      updatePassword,
      refreshProfile: () => loadProfile(userId),
    }
  }, [session, profile, sessionLoading, profileFor, userId, signIn, signUp, signOut, sendPasswordReset, updatePassword, loadProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
