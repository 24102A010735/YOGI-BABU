import DraftBin from './DraftBin'
import {Editor} from './Versions'
import { useState } from 'react'
import { ShieldCheck, FileDown, History } from 'lucide-react'
import Reading from '../components/Reading'
import { client } from '../context/AuthContext'
import { useAsync } from '../lib/useAsync'
import ErrorState from '../components/ErrorState'

async function request(id,action='preview',token=null,note=''){
  const {data,error}=id ? await client.rpc('yb_review_v1',{p_version:id,p_action:action,p_token:token,p_note:note})
    : await client.rpc('yb_review_log_v1')
  if(error)throw Error(error.code==='P0001'?error.message:'Review unavailable. Check your staff access and Phase 11.4 setup.')
  return data
}

function Events({rows}){
  return rows.length?<ol className="max-h-72 divide-y overflow-y-auto text-sm">
    {rows.map((row,i)=><li key={i} className="break-words py-3">
      <strong>{row.title && row.title+' · '}{({approve:'Admin approved',reject:'Changes requested',publish:'Owner published'})[row.action]}</strong>
      <p>{row.name || row.actor} · {row.role} · {new Date(row.at).toLocaleString()}</p>
      <p className="text-xs text-slate-600">Revision {row.revision} · Account {row.actor}</p>
      {row.note&&<p className="mt-1 whitespace-pre-wrap">{row.note}</p>}
    </li>)}
  </ol>:<p>No decisions recorded yet.</p>
}
function Log(){
  const state=useAsync(()=>request(null))
  return state.error?<ErrorState message={state.error} onRetry={state.reload}/>:state.loading?<p>Loading…</p>:<Events rows={state.data}/>
}
export function ReviewLog(){
  const [open,setOpen]=useState(false)
  return <section className="card p-4">
    <button className="flex items-center gap-2 font-bold text-primary-700" aria-expanded={open} onClick={()=>setOpen(!open)}>
      <History size={20}/> {open?'Hide':'Show'} recent review activity
    </button>
    {open&&<Log/>}
  </section>
}

function Asset({file}){
  const [message,setMessage]=useState('')
  async function save(){
    setMessage('Downloading…')
    try{
      const {data,error}=await client.storage.from(file.bucket).download(file.object_path)
      if(error)throw error
      const a=document.createElement('a')
      a.href=URL.createObjectURL(data)
      a.download=file.object_path.split('/').pop()
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),60000)
      setMessage('')
    }catch{setMessage('Download failed. Check access and try again.')}
  }
  return <li className="py-2">
    <button disabled={!file.bucket||message==='Downloading…'} className="flex max-w-full items-center gap-2 break-all text-left font-bold text-primary-700" onClick={save}>
      <FileDown className="shrink-0" size={18}/>{file.object_path}</button>
    <span className="text-sm">{file.bucket?message:'File unavailable'}</span>
  </li>
}
const sections=['Topics','Questions','Exam Ready','Files']
function Material({data,section}){
  const [index,setIndex]=useState(0)
  const [filter,setFilter]=useState('')
  const topic=section==='Topics'
  if(section==='Files')return <ul className="max-h-96 divide-y overflow-auto">{(data.files||[]).map(f=><Asset key={f.id} file={f}/>)}</ul>
  let list=topic?(data.topics||[]):(data.questions||[])
  if(section==='Exam Ready')list=list.filter(q=>q.exam_ready).sort((a,b)=>b.marks-a.marks||a.module_no-b.module_no||
    (a.priority_rank??Infinity)-(b.priority_rank??Infinity)||a.source_order-b.source_order||a.question_no-b.question_no)
  list=list.filter(x=>!filter||x.module_no===Number(filter))
  const row=list[index]
  const blocks=!row?[]:topic?(data.blocks||[]).filter(b=>b.module_no===row.module_no&&b.topic_id===row.topic_id).map(b=>b.block):
    (data.answers||[]).find(a=>a.module_no===row.module_no&&a.question_no===row.question_no)?.blocks
  return <div className="space-y-3">
    <select className="input" aria-label="Module" value={filter} onChange={e=>{setFilter(e.target.value);setIndex(0)}}>
      <option value="">All modules</option>
      {(data.modules||[]).map(m=><option key={m.module_no} value={m.module_no}>{m.module_no}. {m.title}</option>)}
    </select>
    {!row?<p>No entries in this selection.</p>:<>
      <select aria-label="Review entry" className="input" value={index} onChange={e=>setIndex(Number(e.target.value))}>
        {list.map((x,i)=><option value={i} key={i}>{i+1}. {String(x.title||x.prompt).slice(0,100)}</option>)}
      </select>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-primary-700">
        <button className="disabled:text-slate-400" disabled={!index} onClick={()=>setIndex(index-1)}>Previous</button>
        <span>{index+1} of {list.length}</span>
        <button className="disabled:text-slate-400" disabled={index+1===list.length} onClick={()=>setIndex(index+1)}>Next</button>
      </div>
      <article className="max-h-96 overflow-auto rounded-2xl bg-white p-4" key={index+'-'+filter}>
        <p className="text-sm font-bold text-primary-700">Module {row.module_no} · {topic?row.topic_id:'Q'+row.question_no+' · '+row.marks+' marks'+(row.exam_ready?' · Exam Ready':'')}</p>
        <h4 className="my-2 text-lg font-extrabold">{row.title||row.prompt}</h4>
        {!topic&&row.figures?.length>0&&<Reading blocks={row.figures}/>}
        {blocks?.length?<Reading blocks={blocks}/>:<p>No content blocks for this entry.</p>}
      </article>
    </>}
  </div>
}

function Decision({data,refresh,reload}){
  const [note,setNote]=useState('')
  const [checked,setChecked]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const owner=data.role==='owner'
  const allowed=!data.problem&&(owner?data.approved:!data.approved)
  async function decide(action){
    if(busy)return
    if(action==='publish'&&!window.confirm('Publish '+data.subject.title+' to students now?'))return
    setBusy(true);setError('')
    try{
      const result=await request(data.version.id,action,data.token,note)
      if(result?.decision!==action)throw Error('Refresh to check the latest decision.')
      if(action==='publish')refresh()
      else reload()
    }catch(e){setError(e.message);setBusy(false);setChecked(false)}
  }
  return <div className="space-y-3 border-t border-primary-200 pt-4">
    <label className="block text-sm font-bold">Review note (required for changes)
      <textarea className="input mt-1" maxLength={1000} value={note} onChange={e=>setNote(e.target.value)}/>
    </label>
    {!allowed&&<p className="text-sm font-bold">{data.problem?'Approval blocked until checks pass.':owner?'Waiting for admin approval of this revision.':'Already approved. Waiting for the owner.'}</p>}
    {allowed&&<label className="block"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/> I reviewed this revision, its study materials and source permissions.</label>}
    <div className="flex flex-wrap gap-3">
      {!allowed&&<button className="btn-primary" disabled>{owner?'Approve and publish':'Approve for owner review'}</button>}
      {allowed&&<button className="btn-primary" disabled={!checked||busy} onClick={()=>decide(owner?'publish':'approve')}>
        {owner?'Approve and publish':'Approve for owner review'}</button>}
      <button className="btn-outline" disabled={!note.trim()||busy} onClick={()=>decide('reject')}>Request changes</button>
    </div>
    {busy&&<p role="status">Saving decision…</p>}
    {error&&<p role="alert" className="text-red-700">{error}</p>}
  </div>
}
function Panel({id,refresh}){
  const state=useAsync(()=>request(id),[id])
  const [section,setSection]=useState('Topics')
  if(state.loading)return <p role="status">Loading review…</p>
  if(state.error)return <ErrorState message={state.error} onRetry={state.reload}/>
  const data=state.data
  return <div className="mt-3 min-w-0 space-y-4 rounded-2xl bg-primary-50 p-3 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <strong role="status">{data.approved?'Awaiting owner approval':data.changed?'Content changed · new admin approval required':data.history[0]?.action==='reject'?'Changes requested':'Awaiting administrator review'}</strong>
      <button className="font-bold text-primary-700" onClick={state.reload}>Reload review</button>
    </div>
    <p className="text-sm">{data.subject.code} · Version {data.version.version_no} · Revision {data.token.slice(0,12)}</p>
    <div className="rounded-xl bg-white p-4 text-sm">
      <p className="font-bold">{data.role==='owner'?'Owner':'Admin'} · {data.approved?'Step 2 of 2 · Owner publication':'Step 1 of 2 · Admin approval'}</p>
      <p>{data.problem?'Resolve the issue below before approval.':data.role==='owner'?
        data.approved?'Review this version, then confirm and publish below.':'An admin must review this revision and select “Approve for owner review”. Then select Reload review here.':
        data.approved?'The owner can now review and publish this version.':'Check the content and files, then confirm your review below.'}</p>
      <a className="inline-block py-2 font-bold text-primary-700 underline" href={'#decision-'+id}>Go to review actions</a>
    </div>
    {data.problem&&<p role="alert" className="text-red-700">{data.problem}</p>}
    <div className="flex flex-wrap gap-2">{sections.map((s,i)=><button key={s} aria-pressed={s===section} onClick={()=>setSection(s)}
      className={'rounded-xl px-3 py-2 text-sm font-bold '+(s===section?'bg-primary-600 text-white':'bg-white text-primary-700')}>
      {s} {[data.topics,data.questions,data.questions?.filter(q=>q.exam_ready),data.files][i]?.length||0}</button>)}</div>
    {data.version.base_id&&<Editor key={data.token} data={data} reload={state.reload}/>}
    <Material key={section} section={section} data={data}/>
    <h4 className="font-extrabold">Review history</h4>
    <Events rows={data.history}/>
    <div className="scroll-mt-24 space-y-4" id={'decision-'+id}>
      <Decision key={data.token} data={data} refresh={refresh} reload={state.reload}/>
      {data.role==='owner'&&<DraftBin draft={data} refresh={refresh}/>}
    </div>
  </div>
}
export default function DraftReview({id,refresh}){
  const [open,setOpen]=useState(false)
  return <>
    <button className="mt-3 flex items-center gap-2 font-bold text-primary-700" aria-expanded={open} onClick={()=>setOpen(!open)}>
      <ShieldCheck size={18}/> {open?'Close review':'Review draft'}
    </button>
    {open&&<Panel id={id} refresh={refresh}/>}
  </>
}
