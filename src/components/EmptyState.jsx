import YogiMascot from './YogiMascot'

// Friendly "nothing here yet" panel. "action" is an optional button or link.
export default function EmptyState({ title, message, action }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      <YogiMascot className="h-28 w-28" />
      <h3 className="text-xl font-extrabold text-slate-900">{title}</h3>
      <p className="max-w-md text-slate-600">{message}</p>
      {action}
    </div>
  )
}
