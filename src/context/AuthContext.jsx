import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [sessionReady, setSessionReady] = useState(!supabase)
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(false)

  // 1) Find out who is logged in, and listen for login / logout.
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  // 2) Load that person's profile (it holds their role: customer or admin).
  const userId = session?.user?.id
  useEffect(() => {
    if (!supabase || !sessionReady) return
    if (!userId) {
      setProfile(null)
      setProfileLoading(false)
      return
    }
    let cancelled = false
    setProfileLoading(true)
    supabase
      .from('profiles').select('*').eq('id', userId).maybeSingle()
      .then(({ data }) => {
        if (cancelled) return
        setProfile(data)
        setProfileLoading(false)
      })
    return () => { cancelled = true }
  }, [userId, sessionReady])

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error('Incorrect email or password.')
  }, [])

  const signUp = useCallback(async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } })
    if (error) throw new Error(error.message || 'Could not create your account.')
    // If email confirmation is switched on in Supabase there is no session yet.
    return { needsConfirmation: !data.session }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = useMemo(
    () => ({
      user: session?.user || null,
      profile,
      isAdmin: profile?.role === 'admin',
      loading: !sessionReady || profileLoading,
      signIn,
      signUp,
      signOut,
    }),
    [session, profile, sessionReady, profileLoading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
