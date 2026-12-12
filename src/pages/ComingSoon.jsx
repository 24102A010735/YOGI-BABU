import { Link } from 'react-router-dom'
import YogiMascot from '../components/YogiMascot'

// Placeholder for pages that later phases will build.
export default function ComingSoon({ title, message }) {
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center gap-3 px-6 py-12 text-center">
      <YogiMascot className="h-36 w-36" />
      <h1 className="text-3xl font-extrabold text-slate-900">{title}</h1>
      <p className="text-slate-600">{message}</p>
      <Link to="/dashboard" className="btn-primary mt-2">Back to Home</Link>
    </div>
  )
}
