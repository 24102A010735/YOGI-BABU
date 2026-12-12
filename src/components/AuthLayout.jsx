import { Link } from 'react-router-dom'
import YogiMascot from './YogiMascot'

// Shared two-column shell for Sign In / Create Account.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Mascot panel (hidden on small screens) */}
      <aside className="hidden flex-col items-center justify-center gap-6 bg-gradient-to-br from-primary-100 via-primary-50 to-white p-10 lg:flex">
        <YogiMascot className="h-72 w-72" />
        <p className="max-w-sm text-center text-xl font-bold text-primary-800">
          Study smarter, not harder. Yogi Babu has your back.
        </p>
      </aside>

      <section className="flex items-center justify-center bg-primary-50/40 px-4 py-10 sm:px-8">
        <div className="card w-full max-w-md p-6 sm:p-8">
          <Link to="/" className="mb-6 flex items-center gap-2 text-lg font-extrabold text-primary-700">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white">Y</span>
            Yogi Babu
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900">{title}</h1>
          <p className="mb-6 mt-1 text-slate-600">{subtitle}</p>
          {children}
          <p className="mt-6 text-center text-slate-600">{footer}</p>
        </div>
      </section>
    </main>
  )
}
