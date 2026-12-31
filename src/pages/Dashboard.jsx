import { Link, useOutletContext } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useSaved } from '../context/SavedContext'
import { useAsync } from '../lib/useAsync'
import { api, positionLink } from '../lib/api'
import { getGreeting } from '../lib/greeting'
import { features } from '../data/features'
import FeatureCard from '../components/FeatureCard'
import YogiMascot from '../components/YogiMascot'
import SavedSubjectCard from '../components/SavedSubjectCard'
import SkeletonCard from '../components/SkeletonCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'

export default function Dashboard() {
  const { user } = useAuth()
  const {saved:savedSubjects,state:{loading,error,reload}}=useSaved()
  const me=useOutletContext()
  const resume=useAsync(()=>api('/resume'))
  const firstName = user.name.split(' ')[0]



  return (
    <div className="space-y-10">
      {/* Greeting */}
      <section className="flex items-center justify-between gap-6 rounded-card bg-gradient-to-r from-primary-100 to-primary-50 p-6 shadow-soft sm:p-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {getGreeting()}, {firstName}!
          </h1>
          {['owner','admin'].includes(me.data?.role)&&<strong className="text-primary-700">{me.data.role==='owner'?'Owner':'Administrator'}</strong>}
          {resume.data&&<div><Link className="btn-primary mt-3" to={positionLink(resume.data)}>Resume studying <ArrowRight size={17}/></Link></div>}
          <p className="mt-2 max-w-xl text-slate-600">
            Let's make your study journey smarter with Yogi Babu.
          </p>
        </div>
        <YogiMascot className="hidden h-32 w-32 shrink-0 sm:block" />
      </section>

      {[me,resume].map((r,i)=>r.error?<ErrorState key={i} message={r.error} onRetry={r.reload}/>:null)}
      <section aria-labelledby="quick-access">
        <h2 id="quick-access" className="mb-4 text-xl font-extrabold text-slate-900">
          Quick Access
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {features.map((f) => (
            <FeatureCard key={f.id} {...f} />
          ))}
        </div>
      </section>

      {/* Saved subjects */}
      <section aria-labelledby="saved-subjects">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="saved-subjects" className="text-xl font-extrabold text-slate-900">
            My Saved Subjects
          </h2>
          <Link to="/saved" className="inline-flex items-center gap-1 font-bold text-primary-700 hover:underline">
            View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard className="hidden sm:block" />
            <SkeletonCard className="hidden xl:block" />
          </div>
        ) : savedSubjects.length === 0 ? (
          <EmptyState
            title="No saved subjects yet"
            message="Bookmark subjects in the Subject Library and they will show up here."
            action={<Link to="/library" className="btn-primary">Browse Subjects</Link>}
          />
        ) : (
          // Horizontal scroll row on small screens, grid on large
          <div className="-mx-4 flex gap-6 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:grid-cols-3">
            {savedSubjects.slice(0, 3).map((s) => (
              <SavedSubjectCard key={s.id} subject={s} className="w-72 shrink-0 sm:w-auto" />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
