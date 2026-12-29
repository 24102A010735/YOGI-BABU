import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useAsync } from '../lib/useAsync'
import { fetchSubjects } from '../lib/api'
import { useSaved } from '../context/SavedContext'
import SubjectCard from '../components/SubjectCard'
import SkeletonCard from '../components/SkeletonCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'

export default function SubjectLibrary() {
  const { data: subjects, loading, error, reload } = useAsync(fetchSubjects)
  const { isSubjectSaved, toggleSubject } = useSaved()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (subjects ?? []).filter((s) => s.name.toLowerCase().includes(q))
  }, [subjects, query])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900">Subject Library</h1>
        <p className="mt-1 text-slate-600">Pick a subject to start studying. Bookmark the ones you want quick access to.</p>
      </header>

      <div className="relative max-w-xl">
        <label htmlFor="subject-search" className="sr-only">Search subjects</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          id="subject-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subjects..."
          className="input pl-12"
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : !subjects.length ? <EmptyState title="No subjects published yet" message="Approved study material will appear here." /> : filtered.length === 0 ? (
        <EmptyState
          title="No subjects found"
          message={`Nothing matches "${query}". Try a different word.`}
          action={<button type="button" className="btn-outline" onClick={() => setQuery('')}>Clear search</button>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((s) => (
            <SubjectCard key={s.id} subject={s} saved={isSubjectSaved(s.id)} onToggleSave={toggleSubject} />
          ))}
        </div>
      )}
    </div>
  )
}
