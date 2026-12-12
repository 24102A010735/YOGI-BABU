// Pulsing placeholder shown while data loads.
export default function SkeletonCard({ className = '' }) {
  return (
    <div className={`card animate-pulse space-y-4 p-5 ${className}`} aria-hidden="true">
      <div className="h-14 w-14 rounded-2xl bg-slate-200" />
      <div className="h-5 w-2/3 rounded-lg bg-slate-200" />
      <div className="h-4 w-1/3 rounded-lg bg-slate-200" />
      <div className="h-11 w-full rounded-2xl bg-slate-200" />
    </div>
  )
}
