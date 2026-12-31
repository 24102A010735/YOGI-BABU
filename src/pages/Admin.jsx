import DraftBin from './DraftBin'
import {Versions} from './Versions'
import DraftReview, { ReviewLog } from './DraftReview'
import SubjectInbox from './SubjectInbox'
import { useState } from 'react'
import { Link, Navigate, useOutletContext } from 'react-router-dom'
import { BookOpen, ClipboardList, RefreshCw, Search, ChevronDown, ArrowRight } from 'lucide-react'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import ErrorState from '../components/ErrorState'

export default function Admin() {
  const me = useOutletContext()
  if (me.loading) return <p role="status">Checking access…</p>
  if (me.error) return <ErrorState message={me.error} onRetry={me.reload}/>
  if (!['owner','admin'].includes(me.data?.role)) return <Navigate replace to="/dashboard"/>
  return <Overview role={me.data.role}/>
}

function Overview({role}) {
  const [drafts, setDrafts] = useState(false)
  const [filter, setFilter] = useState('')
  const state = useAsync(async () => {
    const queue = await api('/admin/drafts')
    const published = await api('/subjects')
    return {queue, published}
  })
  if (state.loading) return <p role="status">Loading subjects and drafts…</p>
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload}/>
  const {queue, published} = state.data
  const items = (drafts ? queue : published).filter(row =>
    row.title.toLowerCase().includes(filter.trim().toLowerCase()))
  return <section className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="font-bold text-primary-700">{role==='owner'?'Owner':'Administrator'} · Content overview</p>
        <h1 className="text-3xl font-extrabold text-slate-900">Admin dashboard</h1>
      </div>
      <button className="btn-outline" onClick={state.reload}><RefreshCw size={17}/> Refresh</button>
    </header>
    <SubjectInbox/>
    <ReviewLog/>{role==="owner"&&<div className="grid gap-3 sm:grid-cols-2"><Versions role={role} refresh={state.reload}/><DraftBin refresh={state.reload}/></div>}
    <div className="grid grid-cols-2 gap-3 sm:gap-5">
      {[[false,'Published',published,BookOpen],[true,'Drafts',queue,ClipboardList]].map(([flag,label,rows,Icon]) =>
        <button key={label} aria-pressed={drafts===flag}
          onClick={()=>{setDrafts(flag);setFilter('')}}
          className={'card flex flex-col items-start gap-2 p-4 text-left sm:p-6 '+(drafts===flag?'ring-2 ring-primary-600':'hover:ring-2 hover:ring-primary-200')}>
          <span className={'rounded-2xl p-3 '+(flag?'bg-orange-100 text-orange-800':'bg-emerald-100 text-emerald-800')}><Icon/></span>
          <span className="text-3xl font-extrabold">{rows.length}</span>
          <span className="font-bold text-slate-600">{label}</span>
        </button>)}
    </div>
    <div className="card p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">{drafts?'Draft versions':'Published subjects'}</h2>
        <label className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-4 text-slate-500" size={18}/>
          <input type="search" aria-label="Search by title" placeholder="Search by title" className="input pl-10"
            value={filter} onChange={e=>setFilter(e.target.value)}/>
        </label>
      </div>
      {!items.length && <p role="status" className="py-8 text-center text-slate-600">
        {filter.trim()?'No matching titles.':drafts?'No drafts awaiting review.':'No published subjects.'}</p>}
      <ul className="divide-y divide-slate-100">
        {items.map(row=><li className="py-4" key={row.version_id||row.id}>
          {drafts ? <><h3 className="font-extrabold">{row.title}</h3>
            <p className="break-all text-sm text-slate-600">Version ID · {row.version_id}</p>
            <DraftReview id={row.version_id} refresh={state.reload}/></> :
            <Subject role={role} refresh={state.reload} subject={row}/>}
        </li>)}
      </ul>
    </div>
  </section>
}

function Subject({subject,role,refresh}) {
  const [open,setOpen] = useState(false)
  return <>
    <button aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left text-lg font-extrabold"
      onClick={()=>setOpen(!open)}>{subject.title}<ChevronDown className={open?'rotate-180':''}/></button>
    {open && <><Versions subject={subject} role={role} refresh={refresh}/><Details id={subject.id}/></>}
  </>
}

function Details({id}) {
  const state = useAsync(async()=>{
    const base='/subjects/'+id
    const [modules,bank] = await Promise.all([api(base+'/modules'),api(base+'/questions')])
    return {modules,bank}
  },[id])
  if (state.loading) return <p role="status">Counting study material…</p>
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload}/>
  const {modules,bank}=state.data
  const topics=modules.reduce((n,m)=>n+m.topics.length,0)
  return <div className="mt-4 rounded-2xl bg-primary-50 p-4">
    <p className="font-bold">{modules.length} modules · {topics} topics · {bank.length} questions · {bank.filter(q=>q.exam_ready).length} Exam Ready</p>
    <ol className="my-4 space-y-3">
      {modules.map(m=>{
        const rows=bank.filter(q=>q.module===m.module)
        return <li key={m.module}>
          <p className="font-bold">{m.module}. {m.title}</p>
          <p className="text-sm text-slate-600">{m.topics.length} topics · {rows.length} questions · {rows.filter(q=>q.exam_ready).length} Exam Ready</p>
        </li>
      })}
    </ol>
    <div className="flex flex-wrap gap-4">
      {[['subject','Topic-Wise'],['questions','Question Bank'],['exam','Exam Ready']].map(([path,label])=>
        <Link key={path} className="inline-flex items-center gap-1 font-bold text-primary-700 hover:underline" to={'/'+path+'/'+id}>{label}<ArrowRight size={16}/></Link>)}
    </div>
  </div>
}
