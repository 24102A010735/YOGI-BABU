import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function FeatureCard({ title, description, icon: Icon, to, styles }) {
  return (
    <Link
      to={to}
      className={`group flex flex-col gap-4 rounded-card p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-soft-lg ${styles.bg}`}
    >
      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${styles.icon}`}>
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="text-xl font-extrabold text-slate-900">{title}</h3>
      <p className="text-slate-600">{description}</p>
      <span className={`mt-auto inline-flex items-center gap-1 font-bold ${styles.link}`}>
        Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  )
}
