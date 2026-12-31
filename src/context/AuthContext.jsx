import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const AuthContext = createContext(null)
const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
export const client = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) && key?.startsWith('sb_publishable_')
  ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null
const incoming = new URLSearchParams(window.location.search)
const returning = incoming.has('code') || incoming.has('error')

function cleanCallback() {
  if (!returning) return
  const current = new URL(window.location.href)
  for (const k of ['code','error','error_code','error_description']) current.searchParams.delete(k)
  window.history.replaceState(window.history.state,'',current.pathname+current.search)
}

export function AuthProvider({ children }) {
  const [recovering,setRecovering] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(client))
  const [error, setError] = useState(client ? '' : 'Set the Supabase project URL and publishable key in .env.local and restart Vite.')

  useEffect(() => {
    if (!client) return
    let active = true
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      if (!session) setRecovering(false)
      const u = session?.user
      const eligible = u?.email_confirmed_at && !u.is_anonymous && ['google','email'].includes(u.app_metadata?.provider) && /^[^@]+@[^@]+$/.test(u.email || '')
      if (eligible) {
        setUser({ id: u.id, name: String(u.user_metadata?.full_name || u.email.split('@')[0]).slice(0,100), email: u.email, avatar: u.user_metadata?.avatar_url })
        setError('')
      } else {
        setUser(null)
        if (u) {
          setError('Please use a verified email account.')
          setTimeout(() => { if (active) void client.auth.signOut({scope:'local'}) },0)
        } else if (returning && event==='INITIAL_SESSION') {
          setError('This link could not be verified. Request a new link in the same browser.')
        }
      }
      cleanCallback()
      setLoading(false)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  async function signInWithGoogle() {
    if (!client) return
    setError('')
    try {
      const result = await client.auth.signInWithOAuth({
        provider: 'google', options: { redirectTo: window.location.origin + '/signin', queryParams: { prompt: 'select_account' } }
      })
      if (result.error) setError(result.error.message)
    } catch { setError('Could not connect to Supabase. Please retry.') }
  }
  async function signOut() {
    if (!client) return
    try {
      const result = await client.auth.signOut({scope:'local'})
      if (result.error) throw result.error
    } catch { window.alert('Sign out failed. Check your connection and retry.') }
  }
  if (loading) return <p role="status" className="p-10 text-center">Checking sign-in…</p>
  return <AuthContext.Provider value={{user,recovering,finishRecovery:()=>setRecovering(false),signInWithGoogle,signOut,error,configured:Boolean(client)}}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
