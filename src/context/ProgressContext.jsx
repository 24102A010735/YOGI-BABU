import { createContext, useContext, useState } from 'react'
import { useAuth } from './AuthContext'
import { getTopicCount } from '../lib/curriculum'

/**
 * Which topics the student has marked as completed, kept per user in localStorage (mock).
 * Phase 5 replaces this with the "progress" table.
 */
const ProgressContext = createContext(null)

const loadFor = (email) => {
  try {
    const raw = JSON.parse(localStorage.getItem(`yogi_progress_${email}`))
    if (Array.isArray(raw)) return raw
  } catch {
    /* fall through */
  }
  return []
}

// Remounted (via key) whenever the user changes so progress never leaks between accounts.
function ProgressStore({ email, children }) {
  const [done, setDone] = useState(() => (email ? loadFor(email) : []))

  const keyOf = (subjectId, topicId) => `${subjectId}/${topicId}`

  const isCompleted = (subjectId, topicId) => done.includes(keyOf(subjectId, topicId))

  const toggleCompleted = (subjectId, topicId) => {
    const k = keyOf(subjectId, topicId)
    setDone((prev) => {
      const next = prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
      if (email) localStorage.setItem(`yogi_progress_${email}`, JSON.stringify(next))
      return next
    })
  }

  const getCompletedCount = (subjectId) => done.filter((k) => k.startsWith(`${subjectId}/`)).length

  // 0-100, based on completed topics / total topics
  const getSubjectProgress = (subjectId) => {
    const total = getTopicCount(subjectId)
    return total ? Math.round((getCompletedCount(subjectId) / total) * 100) : 0
  }

  return (
    <ProgressContext.Provider value={{ isCompleted, toggleCompleted, getCompletedCount, getSubjectProgress }}>
      {children}
    </ProgressContext.Provider>
  )
}

export function ProgressProvider({ children }) {
  const { user } = useAuth()
  return (
    <ProgressStore key={user?.email ?? 'anonymous'} email={user?.email}>
      {children}
    </ProgressStore>
  )
}

export const useProgress = () => {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>')
  return ctx
}
