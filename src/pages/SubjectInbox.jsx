import DraftImport from './DraftImport'
import { useState } from 'react'
import { UploadCloud, FileArchive } from 'lucide-react'
import { client } from '../context/AuthContext'
import { useAsync } from '../lib/useAsync'
import { inspectPackage } from '../lib/packageReview'

const bucket=()=>client.storage.from('subject-inbox')
function InboxList(){
  const state=useAsync(async()=>{
    const {data,error}=await bucket().list('',{limit:50,sortBy:{column:'created_at',order:'desc'}})
    if(error)throw Error('Inbox unavailable. Check the private bucket and staff permissions.')
    return data
  })
  return <div className="mt-4 border-t pt-3">
    <div className="flex justify-between"><h3 className="font-bold">Recent uploads</h3>
      <button className="text-primary-700 underline" onClick={state.reload}>Refresh inbox</button></div>
    {state.loading?<p>Loading…</p>:state.error?<p role="alert">{state.error}</p>:!state.data.length?<p>No packages uploaded.</p>:
      <ul className="divide-y">{state.data.map(row=><li key={row.name} className="py-2 text-sm">
        <strong>{row.name.slice(0,3)}</strong> · {new Date(row.created_at).toLocaleString()}
        <p className="break-all text-slate-600">{row.name}</p>
        <DraftImport name={row.name}/>
      </li>)}</ul>}
  </div>
}

export default function SubjectInbox(){
  const [open,setOpen]=useState(false)
  const [item,setItem]=useState(null)
  const [busy,setBusy]=useState('')
  const [error,setError]=useState('')
  const [saved,setSaved]=useState('')
  const [confirmed,setConfirmed]=useState(false)
  const [list,setList]=useState(false)
  async function select(file){
    setError('');setSaved('');setItem(null);setConfirmed(false)
    if(!file)return
    setBusy('Checking files on this device…')
    try{setItem({file,...await inspectPackage(file)})}
    catch(e){setError(e.message||'This ZIP could not be read.')}
    finally{setBusy('')}
  }
  async function upload(){
    if(!confirmed||!item?.eligible||busy||saved)return
    setBusy('Uploading to private storage…');setError('')
    try{
      const {error}=await bucket().upload(item.key,item.file.slice(0,item.file.size,'application/zip'),{contentType:'application/zip',upsert:false})
      if(error)throw error
      setSaved(item.key);setList(true)
    }catch(e){
      setError(/duplicate|already exists/i.test(e.message)?'This exact file is already in the inbox.':'Upload could not be confirmed. Refresh the inbox before retrying. Check the bucket setup and your account.')
    }finally{setBusy('')}
  }
  return <section className="card p-4 sm:p-6">
    <button className="flex w-full flex-wrap items-center justify-between gap-2 text-left font-extrabold text-primary-700" aria-expanded={open} onClick={()=>setOpen(!open)}>
      <span className="inline-flex items-center gap-2"><UploadCloud/> New subject package</span>
      <span>{open?'Close':'Open'}</span>
    </button>
    {open&&<div className="mt-4 space-y-4">
      <p>Select a website ZIP up to 50 MB. Preview runs in your browser. Uploads stay private and do not change the student library.</p>
      <label className="block rounded-2xl border-2 border-dashed border-primary-200 bg-primary-50 p-4">
        <span className="mb-2 flex items-center gap-2 font-bold"><FileArchive/> Choose website ZIP</span>
        <input disabled={!!busy} className="w-full min-w-0 text-sm" type="file" accept=".zip" onChange={e=>select(e.target.files[0])}/>
      </label>
      {busy&&<p role="status">{busy}</p>}
      {error&&<p role="alert" className="break-words text-red-700">{error}</p>}
      {item&&<div className="space-y-3">
        <h3 className="break-words text-xl font-extrabold">{item.title} · {item.code}</h3>
        <p>{item.modules} modules · {item.topics} topics · {item.questions} questions · {item.exam} Exam Ready · {item.resources} resources</p>
        {!item.eligible?<p className="rounded-xl bg-orange-50 p-3 text-orange-900">Preview only. {item.reasons.join(" ")}</p>:
        saved?<p role="status" className="text-emerald-800">Stored privately. No student content changed.</p>:<>
          <label className="block"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I reviewed the content and source permissions for this private upload.</label>
          <button disabled={!confirmed||!!busy} className="btn-primary" onClick={upload}>Upload to private inbox</button>
        </>}
      </div>}
      <button className="font-bold text-primary-700" aria-expanded={list} onClick={()=>setList(!list)}>{list?'Hide uploads':'View recent uploads'}</button>
      {list&&<InboxList key={saved}/>}
    </div>}
  </section>
}
