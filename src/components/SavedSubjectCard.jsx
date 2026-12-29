import ChooseMode from './ChooseMode'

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
        </div>
      </div>
      <ChooseMode subject={subject} className="btn-outline mt-auto !py-2" />
    </article>
  )
}
