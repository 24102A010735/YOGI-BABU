import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Bookmark, CheckCircle2, ChevronDown, Circle, Play } from 'lucide-react'
import { useAsync } from '../lib/useAsync'
import { fetchCurriculum } from '../lib/api'
import { flattenTopics, getContinueTopic } from '../lib/curriculum'
import { useProgress } from '../context/ProgressContext'
import { useSaved } from '../context/SavedContext'
import Breadcrumbs from '../components/Breadcrumbs'
import ProgressBar from '../components/ProgressBar'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'

export default function SubjectPage() {
  const { subjectId } = useParams()
  const { data, loading, error, reload } = useAsync(() => fetchCurriculum(subjectId), [subjectId])

  if (error) return <ErrorState message={error} onRetry={reload} />
  if (loading) return <SubjectSkeleton />
  if (!data) {
    return (
      <EmptyState
        title="Subject not found"
        message="We couldn't find that subject. It may have been renamed or removed."
        action={<Link to="/library" className="btn-primary">Back to Subject Library</Link>}
      />
    )
  }
  // key= resets which modules are open when you switch subjects
  return <SubjectView key={subjectId} subject={data.subject} modules={data.modules} />
}

function SubjectView({ subject, modules }) {
  const { isCompleted, getSubjectProgress, getCompletedCount } = useProgress()
  const { isSubjectSaved, toggleSubject } = useSaved()
  const [toggled, setToggled] = useState({}) // moduleId -> true/false, set when the user clicks

  const Icon = subject.icon
  const topicCount = flattenTopics(modules).length
  const completed = getCompletedCount(subject.id)
  const next = getContinueTopic(subject.id, (id) => isCompleted(subject.id, id))
  const saved = isSubjectSaved(subject.id)
  const startLabel = completed === 0 ? 'Start Studying' : completed >= topicCount ? 'Review Subject' : 'Continue Studying'

  // By default only the module that holds the next unfinished topic is open
  const isOpen = (m) => toggled[m.id] ?? m.id === next?.moduleId

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Subject Library', to: '/library' }, { label: subject.name }]} />

      {/* Header */}
      <header className="card flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center">
        <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${subject.styles.icon}`}>
          <Icon className="h-8 w-8" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold text-slate-900">{subject.name}</h1>
          <p className="mt-1 font-semibold text-slate-500">
            {modules.length} Modules · {topicCount} Topics · {completed} completed
          </p>
          <ProgressBar className="mt-3 max-w-md" value={getSubjectProgress(subject.id)} label={`${subject.name} progress`} />
        </div>
        <div className="flex flex-wrap gap-3 md:flex-col">
          {next && (
            <Link to={`/subject/${subject.id}/topic/${next.id}`} className="btn-primary">
              <Play className="h-5 w-5" aria-hidden="true" /> {startLabel}
            </Link>
          )}
          <button type="button" onClick={() => toggleSubject(subject.id)} aria-pressed={saved} className="btn-outline">
            <Bookmark className={`h-5 w-5 ${saved ? 'fill-primary-600' : ''}`} aria-hidden="true" />
            {saved ? 'Saved' : 'Save subject'}
          </button>
        </div>
      </header>

      {/* Modules */}
      <section aria-label="Modules" className="space-y-4">
        {modules.map((m) => {
          const open = isOpen(m)
          const done = m.topics.filter((t) => isCompleted(subject.id, t.id)).length
          return (
            <div key={m.id} className="card overflow-hidden">
              <h2>
                <button
                  type="button"
                  id={`${m.id}-button`}
                  aria-expanded={open}
                  aria-controls={`${m.id}-panel`}
                  onClick={() => setToggled((t) => ({ ...t, [m.id]: !open }))}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-primary-50/50"
                >
                  <span className="rounded-xl bg-emerald-100 px-3 py-1 text-sm font-extrabold text-emerald-800">
                    Module {m.roman}
                  </span>{' '}
                  <span className="flex-1 font-extrabold text-slate-900">{m.title}</span>{' '}
                  <span className="hidden text-sm font-semibold text-slate-500 sm:inline">
                    {done}/{m.topics.length} done
                  </span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
              </h2>

              <div id={`${m.id}-panel`} role="region" aria-labelledby={`${m.id}-button`} hidden={!open}>
                <ol className="divide-y divide-primary-50 border-t border-primary-100">
                  {m.topics.map((t, i) => (
                    <li key={t.id}>
                      <Link
                        to={`/subject/${subject.id}/topic/${t.id}`}
                        className="flex items-center gap-3 px-5 py-3 font-semibold text-slate-700 hover:bg-primary-50 hover:text-primary-800"
                      >
                        {isCompleted(subject.id, t.id) ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-label="Completed" />
                        ) : (
                          <Circle className="h-5 w-5 shrink-0 text-slate-300" aria-hidden="true" />
                        )}
                        <span className="w-10 shrink-0 text-sm text-slate-400">{m.number}.{i + 1}</span>
                        <span className="flex-1">{t.title}</span>
                        {!t.hasContent && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-500">Coming soon</span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}

function SubjectSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden="true">
      <div className="h-4 w-48 rounded bg-slate-200" />
      <div className="card h-36" />
      {Array.from({ length: 5 }, (_, i) => <div key={i} className="card h-16" />)}
    </div>
  )
}
