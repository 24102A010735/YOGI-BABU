import { createContext, useContext, useState } from 'react'
import { useAuth } from './AuthContext'
import { seedSavedQuestions, seedSavedSubjectIds } from '../data/subjects'

/**
 * Saved subjects + saved questions, kept per user in localStorage (mock).
 * Phase 5 replaces this with the saved_subjects / saved_questions tables.
 */
const SavedContext = createContext(null)

const loadFor = (email) => {
  try {
    const raw = localStorage.getItem(`yogi_saved_${email}`)
    if (raw) return JSON.parse(raw)
  } catch {
    /* fall through to defaults */
  }
  return { subjectIds: seedSavedSubjectIds, questions: seedSavedQuestions }
}

// Remounted (via key) whenever the user changes, so one user never sees another's data.
function SavedStore({ email, children }) {
  const [data, setData] = useState(() => (email ? loadFor(email) : { subjectIds: [], questions: [] }))

  const commit = (updater) =>
    setData((prev) => {
      const next = updater(prev)
      if (email) localStorage.setItem(`yogi_saved_${email}`, JSON.stringify(next))
      return next
    })

  const isSubjectSaved = (id) => data.subjectIds.includes(id)
  const toggleSubject = (id) =>
    commit((d) => ({
      ...d,
      subjectIds: d.subjectIds.includes(id) ? d.subjectIds.filter((s) => s !== id) : [...d.subjectIds, id],
    }))

  const isQuestionSaved = (id) => data.questions.some((q) => q.id === id)
  const saveQuestion = (q) =>
    commit((d) => (d.questions.some((x) => x.id === q.id) ? d : { ...d, questions: [...d.questions, q] }))
  const removeQuestion = (id) => commit((d) => ({ ...d, questions: d.questions.filter((q) => q.id !== id) }))

  const value = {
    savedSubjectIds: data.subjectIds,
    savedQuestions: data.questions,
    isSubjectSaved,
    toggleSubject,
    isQuestionSaved,
    saveQuestion, // used by the Question Bank in Phase 4
    removeQuestion,
  }
  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
}

export function SavedProvider({ children }) {
  const { user } = useAuth()
  return (
    <SavedStore key={user?.email ?? 'anonymous'} email={user?.email}>
      {children}
    </SavedStore>
  )
}

export const useSaved = () => {
  const ctx = useContext(SavedContext)
  if (!ctx) throw new Error('useSaved must be used inside <SavedProvider>')
  return ctx
}
