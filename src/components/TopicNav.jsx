import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Circle, List } from 'lucide-react'
import { useProgress } from '../context/ProgressContext'

// Left-hand list of every module and topic in a subject. Always visible on large screens,
// behind a "Topics" button on small screens.
export default function TopicNav({ subject, modules, currentTopicId }) {
  const { isCompleted } = useProgress()
  const [open, setOpen] = useState(false)

  // Collapse the mobile list after choosing a topic
  useEffect(() => setOpen(false), [currentTopicId])

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="topic-nav"
        className="btn-outline mb-3 w-full lg:hidden"
      >
        <List className="h-5 w-5" aria-hidden="true" /> {open ? 'Hide topics' : 'Browse topics'}
      </button>

      <nav
        id="topic-nav"
        aria-label={`Topics in ${subject.name}`}
        className={`card max-h-[70vh] overflow-y-auto p-4 lg:sticky lg:top-6 lg:block lg:max-h-[calc(100vh-3rem)] ${open ? 'block' : 'hidden'}`}
      >
        <Link to={`/subject/${subject.id}`} className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-primary-700 hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {subject.name}
        </Link>

        {modules.map((m) => (
          <div key={m.id} className="mb-4 last:mb-0">
            <p className="px-2 pb-1 text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Module {m.roman}
            </p>
            <p className="px-2 pb-1 text-sm font-bold text-slate-800">{m.title}</p>
            <ul className="space-y-0.5">
              {m.topics.map((t) => {
                const done = isCompleted(subject.id, t.id)
                return (
                  <li key={t.id}>
                    <NavLink
                      to={`/subject/${subject.id}/topic/${t.id}`}
                      className={({ isActive }) =>
                        `flex items-start gap-2 rounded-xl px-2 py-2 text-sm font-semibold transition ${
                          isActive ? 'bg-emerald-100 text-emerald-900' : 'text-slate-600 hover:bg-primary-50 hover:text-primary-800'
                        }`
                      }
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label="Completed" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                      )}
                      <span>{t.title}</span>
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )
}
