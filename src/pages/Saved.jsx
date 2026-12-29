import {Link} from 'react-router-dom'
import {useSaved} from '../context/SavedContext'
import SubjectCard from '../components/SubjectCard'
import EmptyState from '../components/EmptyState'
export default function Saved(){
  const {saved,toggleSubject,state}=useSaved()
  return <div className="space-y-6">
    <h1 className="text-3xl font-extrabold text-slate-900">Saved Subjects</h1>
    {state.loading?<p>Loading bookmarks…</p>:state.error?null:saved.length?
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{saved.map(s=><SubjectCard key={s.id} subject={s} saved onToggleSave={toggleSubject}/>)}</div>:
      <EmptyState title="No saved subjects yet" message="Use the bookmark on a subject to keep it here." action={<Link to="/library" className="btn-primary">Browse Subjects</Link>}/>}
  </div>
}
