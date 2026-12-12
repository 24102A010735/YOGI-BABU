import { subjects } from '../data/subjects'

// MOCK API. Every call is async with a small delay so loading states are real.
// Phase 5 swaps the bodies for Supabase queries; the function names stay the same.
const delay = (ms) => new Promise((r) => setTimeout(r, ms))

export async function fetchSubjects() {
  await delay(600)
  return subjects
}
