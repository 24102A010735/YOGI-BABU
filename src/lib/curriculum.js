import { rawCurriculum } from '../data/curriculum'
import { topicContent } from '../data/topicContent'

// Helpers that turn the raw curriculum data into modules/topics the pages can use.
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

export const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const cache = {}

// Modules for a subject: [{ id, number, roman, title, topics: [{ id, title, hasContent, ... }] }]
export function getModules(subjectId) {
  if (cache[subjectId]) return cache[subjectId]
  const raw = rawCurriculum[subjectId]
  if (!raw) return null
  cache[subjectId] = raw.map(([title, topicTitles], mi) => ({
    id: `module-${mi + 1}`,
    number: mi + 1,
    roman: ROMAN[mi],
    title,
    topics: topicTitles.map((t) => ({
      id: slugify(t),
      title: t,
      hasContent: Boolean(topicContent[`${subjectId}/${slugify(t)}`]),
    })),
  }))
  return cache[subjectId]
}

// All topics of a subject as one ordered list (used for Previous / Next).
export const flattenTopics = (modules) =>
  modules.flatMap((m) =>
    m.topics.map((t) => ({ ...t, moduleId: m.id, moduleNumber: m.number, moduleRoman: m.roman, moduleTitle: m.title }))
  )

export const getTopicContent = (subjectId, topicId) => topicContent[`${subjectId}/${topicId}`] ?? null

export const getTopicCount = (subjectId) => {
  const modules = getModules(subjectId)
  return modules ? flattenTopics(modules).length : 0
}

// First topic the student has not finished (or the first topic if all are done).
// isDone(topicId) => boolean
export function getContinueTopic(subjectId, isDone) {
  const modules = getModules(subjectId)
  if (!modules) return null
  const flat = flattenTopics(modules)
  return flat.find((t) => !isDone(t.id)) ?? flat[0] ?? null
}
