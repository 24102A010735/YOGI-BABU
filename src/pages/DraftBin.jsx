import {useState} from 'react'
import {client} from '../context/AuthContext'

export default function DraftBin({draft,refresh}){
 const [rows,setRows]=useState(null)
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 async function run(action,row){
  if(busy)return
  if(action==='discard'&&!window.confirm('Remove '+draft.subject.title+' v'+draft.version.version_no+' from Drafts? Published content stays unchanged. You can recover it from Removed drafts while the same release is live.'))return
  if(action==='recover'&&!window.confirm('Return '+row.title+' v'+row.number+' to Drafts for fresh review? Students will see no change.'))return
  setBusy(true);setMessage('')
  try{
   const {data,error}=await client.rpc('yb_draft_bin_v1',{p_action:action,p_version:draft?.version.id||row?.id||null,p_token:draft?.token||row?.receipt||null})
   if(error)throw Error(error.message)
   if(action==='bin')setRows(data)
   else if(data?.action===action)refresh()
   else throw Error('Refresh the dashboard to confirm the result.')
  }catch(e){setMessage(e.message)}finally{setBusy(false)}
 }
 return <div className="space-y-2 rounded-2xl bg-white p-4">
  {draft?<><button className="btn-outline text-red-700" disabled={busy} onClick={()=>run('discard')}>Remove draft</button>
   <p className="text-sm text-slate-600">Keeps published content and files. Recover before a newer version goes live.</p></>:
   <button className="font-bold text-primary-700" aria-expanded={!!rows} disabled={busy} onClick={()=>rows?setRows(null):run('bin')}>{rows?'Close · ':''}Removed drafts</button>}
  {rows?.length===0&&<p>No removed drafts.</p>}
  {rows?.map(row=><div key={row.id} className="space-y-2 border-t py-2">
   <p className="font-bold">{row.title} · Version {row.number}</p>
   <p className="text-sm">{new Date(row.removed).toLocaleString()}</p>
   {row.hidden?<p>Subject hidden. Showing it to students will also reopen draft access.</p>:
    row.outdated?<p>The published release changed. This copy is retained for manual review.</p>:
    row.blocked?<p>Another draft is open. Only one draft can be active.</p>:
    <button className="btn-outline" disabled={busy} onClick={()=>run('recover',row)}>Restore draft</button>}
  </div>)}
  {busy&&<p role="status">Updating…</p>}
  {message&&<p role="alert" className="text-red-700">{message}</p>}
 </div>
}
