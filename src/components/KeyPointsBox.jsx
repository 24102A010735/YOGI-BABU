import { Lightbulb } from 'lucide-react'

// Highlighted summary box shown on every topic page.
export default function KeyPointsBox({ points }) {
  return (
    <section aria-labelledby="key-points" className="rounded-card border-2 border-amber-200 bg-amber-50 p-5 sm:p-6">
      <h2 id="key-points" className="mb-3 flex items-center gap-2 text-xl font-extrabold text-amber-900">
        <Lightbulb className="h-6 w-6" aria-hidden="true" /> Key Points
      </h2>
      <ul className="list-disc space-y-2 pl-5 text-amber-950 marker:text-amber-600">
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </section>
  )
}
