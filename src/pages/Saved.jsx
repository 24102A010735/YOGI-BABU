import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Trash2 } from 'lucide-react'
import { useAsync } from '../lib/useAsync'
import { fetchSubjects } from '../lib/api'
import { useSaved } from '../context/SavedContext'
import SavedSubjectCard from '../components/SavedSubjectCard'
import SkeletonCard from '../components/SkeletonCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'

const TABS = [
  { id: 'subjects', label: 'Saved Subjects' },
  { id: 'questions', label: 'Saved Questions' },
]

export default function Saved() {
  const [tab, setTab] = useState('subjects')
  const { savedSubjectIds, savedQuestions, removeQuestion } = useSaved()
  const { data: subjects, loading, error, reload } = useAsync(fetchSubjects)

  const savedSubjects = (subjects ?? []).filter((s) => savedSubjectIds.includes(s.id))

  // Left/Right arrows move between tabs (standard tab keyboard behaviour)
  const onTabKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const next = tab === 'subjects' ? 'questions' : 'subjects'
    setTab(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900">Saved</h1>
        <p className="mt-1 text-slate-600">Everything you bookmarked, in one place.</p>
      </header>

      {/* Tabs */}
      <div role="tablist" aria-label="Saved items" className="inline-flex rounded-2xl bg-primary-100 p-1" onKeyDown={onTabKeyDown}>
        {TABS.map((t) => {
          const selected = tab === t.id
          const count = t.id === 'subjects' ? savedSubjectIds.length : savedQuestions.length
          return (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition sm:px-6 ${
                selected ? 'bg-white text-primary-700 shadow-soft' : 'text-primary-800 hover:text-primary-900'
              }`}
            >
              {t.label} ({count})
            </button>
          )
        })}
      </div>

      {/* Saved subjects */}
      {tab === 'subjects' && (
        <section id="panel-subjects" role="tabpanel" aria-labelledby="tab-subjects">
          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : savedSubjects.length === 0 ? (
            <EmptyState
              title="No saved subjects"
              message="Tap the bookmark on any subject in the Subject Library to save it here."
              action={<Link to="/library" className="btn-primary">Go to Subject Library</Link>}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {savedSubjects.map((s) => <SavedSubjectCard key={s.id} subject={s} />)}
            </div>
          )}
        </section>
      )}

      {/* Saved questions */}
      {tab === 'questions' && (
        <section id="panel-questions" role="tabpanel" aria-labelledby="tab-questions">
          {savedQuestions.length === 0 ? (
            <EmptyState
              title="No saved questions"
              message="Save questions from the Question Bank to revise them here later."
              action={<Link to="/questions" className="btn-primary">Open Question Bank</Link>}
            />
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <caption className="sr-only">Saved questions</caption>
                <thead className="border-b border-primary-100 text-sm text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-bold">Question</th>
                    <th scope="col" className="px-5 py-4 font-bold">Subject</th>
                    <th scope="col" className="px-5 py-4 font-bold">Marks</th>
                    <th scope="col" className="px-5 py-4 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-50">
                  {savedQuestions.map((q) => (
                    <tr key={q.id}>
                      <td className="max-w-sm px-5 py-4 font-semibold text-slate-800">{q.text}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">{q.subject}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-sm font-extrabold ${
                            q.marks === 8 ? 'bg-orange-100 text-orange-700' : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {q.marks}M
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link to="/questions" className="rounded-xl p-2 text-primary-700 hover:bg-primary-50" aria-label={`View question: ${q.text}`}>
                            <Eye className="h-5 w-5" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeQuestion(q.id)}
                            className="rounded-xl p-2 text-red-600 hover:bg-red-50"
                            aria-label={`Remove question: ${q.text}`}
                          >
                            <Trash2 className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
