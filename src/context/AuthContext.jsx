import { createContext, useContext, useState } from 'react'

/**
 * MOCK AUTH: stores users in localStorage so the UI works with no backend.
 * Passwords are stored in plain text here ONLY because this is a placeholder.
 * Phase 5 replaces these functions with Supabase Auth calls (same signatures).
 */
const AuthContext = createContext(null)
const USERS_KEY = 'yogi_users'
const SESSION_KEY = 'yogi_session'

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const delay = (ms) => new Promise((r) => setTimeout(r, ms))

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read(SESSION_KEY, null))

  const startSession = (u) => {
    setUser(u)
    localStorage.setItem(SESSION_KEY, JSON.stringify(u))
  }

  const signUp = async ({ name, email, password }) => {
    await delay(700) // simulate network
    const users = read(USERS_KEY, [])
    const normalized = email.trim().toLowerCase()
    if (users.some((u) => u.email === normalized)) {
      throw new Error('An account with this email already exists.')
    }
    users.push({ name: name.trim(), email: normalized, password })
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
    startSession({ name: name.trim(), email: normalized })
  }

  const signIn = async ({ email, password }) => {
    await delay(700)
    const found = read(USERS_KEY, []).find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    )
    if (!found) throw new Error('Incorrect email or password.')
    startSession({ name: found.name, email: found.email })
  }

  const signInWithGoogle = async () => {
    await delay(700)
    startSession({ name: 'Google Student', email: 'student@gmail.com' })
  }

  const signOut = () => {
    setUser(null)
    localStorage.removeItem(SESSION_KEY)
  }

  return (
    <AuthContext.Provider value={{ user, signUp, signIn, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
