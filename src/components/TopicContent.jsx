import { BookOpenText, Pencil, Sigma, Target, Workflow } from 'lucide-react'
import DiagramView from './DiagramView'
import Formula from './Formula'
import KeyPointsBox from './KeyPointsBox'

// Renders the notes for one topic: objective, explanation, diagram, key points, formulas, examples.
export default function TopicContent({ content }) {
  return (
    <div className="space-y-6">
      <section aria-labelledby="objective" className="rounded-card bg-emerald-50 p-5 sm:p-6">
        <h2 id="objective" className="mb-2 flex items-center gap-2 text-xl font-extrabold text-emerald-900">
          <Target className="h-6 w-6" aria-hidden="true" /> Objective
        </h2>
        <p className="text-emerald-950">{content.objective}</p>
      </section>

      <section aria-labelledby="explanation" className="card p-5 sm:p-6">
        <h2 id="explanation" className="mb-3 flex items-center gap-2 text-xl font-extrabold text-slate-900">
          <BookOpenText className="h-6 w-6 text-primary-600" aria-hidden="true" /> Explanation
        </h2>
        <div className="space-y-3 leading-relaxed text-slate-700">
          {content.explanation.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      {content.diagram && (
        <section aria-labelledby="diagram" className="card p-5 sm:p-6">
          <h2 id="diagram" className="mb-3 flex items-center gap-2 text-xl font-extrabold text-slate-900">
            <Workflow className="h-6 w-6 text-primary-600" aria-hidden="true" /> Diagram
          </h2>
          <div className="overflow-x-auto rounded-2xl bg-primary-50/50 p-3">
            <DiagramView diagram={content.diagram} />
          </div>
          <p className="mt-2 text-center text-sm font-semibold text-slate-500">{content.diagram.title}</p>
        </section>
      )}

      <KeyPointsBox points={content.keyPoints} />

      {content.formulas?.length > 0 && (
        <section aria-labelledby="formulas" className="card p-5 sm:p-6">
          <h2 id="formulas" className="mb-3 flex items-center gap-2 text-xl font-extrabold text-slate-900">
            <Sigma className="h-6 w-6 text-primary-600" aria-hidden="true" /> Formulas
          </h2>
          <ul className="space-y-3">
            {content.formulas.map((f) => (
              <li key={f.name} className="rounded-2xl border-2 border-primary-100 bg-primary-50/50 px-4 py-3">
                <p className="text-sm font-bold text-slate-500">{f.name}</p>
                <p className="overflow-x-auto text-lg text-primary-900">
                  <Formula expr={f.expr} />
                </p>
                {f.note && (
                  <p className="overflow-x-auto text-lg text-primary-900">
                    <Formula expr={f.note} />
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {content.examples?.length > 0 && (
        <section aria-labelledby="examples" className="card p-5 sm:p-6">
          <h2 id="examples" className="mb-3 flex items-center gap-2 text-xl font-extrabold text-slate-900">
            <Pencil className="h-6 w-6 text-primary-600" aria-hidden="true" /> Examples
          </h2>
          <div className="space-y-3">
            {content.examples.map((ex) => (
              <div key={ex.title} className="rounded-2xl bg-sky-50 px-4 py-3">
                <h3 className="font-extrabold text-sky-900">{ex.title}</h3>
                <p className="mt-1 text-sky-950">{ex.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
