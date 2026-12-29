export const flattenTopics = (modules) =>
  modules.flatMap((m) =>
    m.topics.map((t) => ({ ...t, moduleId: m.id, moduleNumber: m.number, moduleRoman: m.roman, moduleTitle: m.title }))
  )

