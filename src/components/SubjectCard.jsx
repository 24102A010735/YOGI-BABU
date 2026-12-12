import { Link } from 'react-router-dom'
import { Bookmark } from 'lucide-react'

// Subject Library card with a bookmark toggle.
export default function SubjectCard({ subject, saved, onToggleSave }) {
  const Icon = subject.icon
  return (
    <article className="card flex flex-col gap-4 p-5 transition hover:-translate-y-1 hover:shadow-soft-lg">
      <div className="flex items-start justify-between">
        <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${subject.styles.icon}`}>
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <button
          type="button"
          onClick={() => onToggleSave(subject.id)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${subject.name} from saved` : `Save ${subject.name}`}
          className="rounded-xl p-2 text-primary-600 hover:bg-primary-50"
        >
          <Bookmark className={`h-6 w-6 ${saved ? 'fill-primary-600' : ''}`} aria-hidden="true" />
        </button>
      </div>
      <div>
        <h3 className="text-lg font-extrabold text-slate-900">{subject.name}</h3>
        <p className="text-sm font-semibold text-slate-500">{subject.modules} Modules</p>
      </div>
      <Link to={`/subject/${subject.id}`} className="btn-primary mt-auto">
        Explore Subject
      </Link>
    </article>
  )
}
