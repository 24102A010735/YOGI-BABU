import { AlertTriangle } from 'lucide-react'

// Shown when loading fails. onRetry re-runs the request.
export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div role="alert" className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="text-xl font-extrabold text-slate-900">We couldn't load this</h3>
      <p className="max-w-md text-slate-600">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary">
          Try again
        </button>
      )}
    </div>
  )
}
