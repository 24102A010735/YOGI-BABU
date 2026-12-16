import { subjects } from '../data/subjects'
import { getModules, getTopicContent } from './curriculum'

// MOCK API. Every call is async with a small delay so loading states are real.
// Phase 5 swaps the bodies for Supabase queries; the function names stay the same.
const delay = (ms) => new Promise((r) => setTimeout(r, ms))

export async function fetchSubjects() {
  await delay(600)
  return subjects
}

// One subject plus its modules and topics, or null if the subject does not exist.
export async function fetchCurriculum(subjectId) {
  await delay(400)
  const subject = subjects.find((s) => s.id === subjectId)
  const modules = getModules(subjectId)
  return subject && modules ? { subject, modules } : null
}

// Notes for one topic, or null when none have been written yet.
export async function fetchTopicContent(subjectId, topicId) {
  await delay(300)
  return getTopicContent(subjectId, topicId)
}
