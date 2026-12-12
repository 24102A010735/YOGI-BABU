import { Link } from 'react-router-dom'
import ProgressBar from './ProgressBar'

// Saved subject with progress and a "Continue Studying" button.
export default function SavedSubjectCard({ subject, className = '' }) {
  const Icon = subject.icon
  return (
    <article className={`card flex flex-col gap-4 p-5 ${className}`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${subject.styles.icon}`}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="truncate font-extrabold text-slate-900">{subject.name}</h3>
          <p className="text-sm font-semibold text-slate-500">{subject.modules} Modules</p>
        </div>
      </div>
      <ProgressBar value={subject.progress} label={`${subject.name} progress`} />
      <Link to={`/subject/${subject.id}`} className="btn-outline mt-auto !py-2">
        Continue Studying
      </Link>
    </article>
  )
}
