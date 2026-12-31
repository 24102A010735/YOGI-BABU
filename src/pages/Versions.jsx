import {useState} from 'react'
import {client} from '../context/AuthContext'

async function request(action,id=null,values={},token=null){
 const {data,error}=await client.rpc('yb_versions_v1',{p_action:action,p_id:id,p_data:values,p_token:token})
 if(error)throw Error(error.message)
 return data
}

export function Versions({subject,role,refresh}){
 const [rows,set]=useState(null),[busy,wait]=useState(false),[error,warn]=useState('')
 const live=rows?.find(x=>x.state==='published')?.id
 const draft=rows?.some(x=>x.state==='draft')
 async function run(action,row){
  if(busy)return
  const message={copy:'Create a private draft from version '+row?.number+'? Students keep the current version.',
   hide:'Hide '+subject?.title+' from students and guests now? This also pauses draft access. All files and versions are kept.',
   restore:'Show the published version of '+row?.title+' to students and guests now? Drafts stay private.'}[action]
  if(message&&!window.confirm(message))return
  wait(true);warn('')
  try{
   let current=live
   if(action==='hide'&&!current){
    const list=await request('list',subject.id)
    current=list.find(r=>r.state==='published')?.id
    if(!current)throw Error('The published release changed. Refresh the dashboard.')
   }
   const result=await request(action,subject?.id||row?.id,{live:current,source:row?.id})
   if(!message)set(action==='list'?result.filter(r=>r.state!=='archived'||r.date):result)
   else {
    if(action==='copy')window.alert('Draft created. Open Drafts → Review draft → Edit draft.')
    refresh()
   }
  }catch(e){warn(e.message)}finally{wait(false)}
 }
 return <div className="mt-3 space-y-3 rounded-2xl bg-white p-3">
  {subject&&role==='owner'&&<div className="flex flex-wrap items-center justify-between gap-3">
   <span className="font-bold text-emerald-700">Visible to students</span>
   <button className="btn-outline text-red-700" disabled={busy} onClick={()=>run('hide')}>Hide from students</button>
  </div>}
  <button className="font-bold text-primary-700" disabled={busy} onClick={()=>rows?set(null):run(subject?'list':'hidden')}>
   {rows?'Close · ':''}{subject?'Version history':'Hidden subjects'}</button>
  {rows?.length===0&&<p>Nothing here yet.</p>}
  {rows?.map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t py-2">
   {subject?<><span>Version {item.number} · {item.state}{item.from?' · copied from v'+item.from:''}</span>
   {item.state==='draft'?<span>Open Drafts to edit</span>:!draft&&
   <button disabled={busy} className="btn-outline" onClick={()=>run('copy',item)}>
    {item.id===live?'Create editing draft':'Restore as draft'}</button>}</>:
   <>{item.title}<button className="btn-outline" disabled={busy} onClick={()=>run('restore',item)}>Show to students</button></>}
  </div>)}

  {busy&&<p role="status">Working…</p>}
  {error&&<p role="alert">{error}</p>}
 </div>
}

const actions={question:'Question and priority',answer:'Answer passage',topic:'Topic passage',add:'Add question with answer',image:'Replace image'}
const passages=(block,fields)=>['text','content','code','formula','caption','alt'].filter(k=>typeof block?.[k]==='string')
 .map(field=>({...fields,field,text:block[field],label:fields.label+' · '+field+' · '+block[field].slice(0,60)}))
function options(d,action){
 const questions=d.questions||[]
 const label=q=>'M'+q.module_no+' · Q'+q.question_no
 const topic=t=>'M'+t.module_no+' · '+t.title
 switch(action){
  case 'question':return questions.map(q=>({module:q.module_no,number:q.question_no,text:q.prompt,marks:q.marks,
   exam:q.exam_ready,priority:q.priority_sort,label:label(q)+' · '+q.prompt.slice(0,70)}))
  case 'answer':return (d.answers||[]).flatMap(q=>q.blocks.flatMap((b,i)=>passages(b,{module:q.module_no,number:q.question_no,position:i,label:label(q)+' · '+(i+1)})))
  case 'topic':return (d.blocks||[]).flatMap(b=>passages(b.block,{module:b.module_no,topic:b.topic_id,position:b.position,label:b.topic_id+' · '+b.position}))
  case 'add':return (d.topics||[]).map(t=>({label:topic(t),module:t.module_no,topic:t.topic_id}))
  case 'image':return (d.files||[]).filter(f=>f.bucket==='academic-images').map(f=>({label:f.object_path,file:f.id}))
 }
}

export function Editor({data,reload}){
 const [open,toggle]=useState(false),[action,choose]=useState('question'),[index,set]=useState(0)
 const [busy,wait]=useState(false),[error,warn]=useState(''),[marks,mark]=useState(8)
 const [filter,search]=useState('')
 const items=open?options(data,action):[]
 const matches=items.filter(x=>[x.label,x.text].join(' ').toLowerCase().includes(filter.trim().toLowerCase()))
 const item=matches[index]
 const short=(action==='add'?marks:item?.marks)===2
 async function save(e){
  e.preventDefault()
  if(busy||!item)return
  if(data.approved&&!window.confirm('Saving will require another admin review. Continue?'))return
  const form=new FormData(e.currentTarget)
  const payload={...item,text:form.get('text')}
  delete payload.label
  wait(true);warn('')
  try{
   if(action==='image'){
    delete payload.text
    const file=form.get('upload')
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||!file.size||file.size>5242880)throw Error('Choose a PNG, JPEG or WebP up to 5 MB.')
    const decoded=await createImageBitmap(file)
    decoded.close()
    payload.path=[data.subject.code,'v'+data.version.version_no,item.label.split('/')[2],crypto.randomUUID()+'.'+file.type.split('/')[1]].join('/')
    const upload=await client.storage.from('academic-images').upload(payload.path,file,{upsert:false})
    if(upload.error)throw Error(upload.error.message)
   }
   if(action==='question'||action==='add')payload.exam=short||form.has('exam')
   if(action==='question')payload.priority=Number(form.get('priority'))
   if(action==='add')Object.assign(payload,{marks,answer:form.get('answer')})
   await request(action,data.version.id,payload,data.token)
   reload()
  }catch(err){warn(err.message);wait(false)}
 }
 return <div className="min-w-0 rounded-2xl bg-white p-4">
  <button className="font-bold text-primary-700" disabled={busy} onClick={()=>toggle(!open)}>{open?'Close editor':'Edit draft'}</button>
  {open&&<fieldset disabled={busy} className="mt-3 min-w-0 space-y-3">
   <p className="text-sm">Save one change at a time. Each save resets approval. PDFs stay unchanged.</p>
   <label className="block">Edit type<select className="input" value={action} onChange={e=>{choose(e.target.value);search('');set(0);warn('')}}>
    {Object.entries(actions).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
   <label className="block">Filter items<input type="search" className="input" placeholder="Topic, question number or text" value={filter} onChange={e=>{search(e.target.value);set(0)}}/></label>
   <p role="status">{matches.length} of {items.length} items</p>
   {item?<><label className="block">{action==='add'?'Link to topic':'Select item'}<select className="input" value={index} onChange={e=>set(Number(e.target.value))}>
    {matches.map((x,i)=><option key={i} value={i}>{x.label}</option>)}</select></label>
   <form key={action+'-'+items.indexOf(item)} className="space-y-3" onSubmit={save}>
    {action==='image'?<label className="block">Replacement image (5 MB maximum)<input className="block w-full" name="upload" type="file" required accept="image/png,image/jpeg,image/webp"/></label>:
    <label className="block">{action==='question'||action==='add'?'Question':'Passage'}<textarea className="input" rows={5} name="text" required maxLength={30000} defaultValue={item.text}/></label>}
    {action==='add'&&<><label className="block">Answer<textarea className="input" name="answer" rows={5} required maxLength={30000}/></label>
     <label className="block">Marks<select className="input" value={marks} onChange={e=>mark(Number(e.target.value))}><option>8</option><option>2</option></select></label></>}
    {action==='question'&&<label className="block">Priority position (1 is first)<input type="number" required min="1" max={items.length} className="input" name="priority" defaultValue={item.priority}/></label>}
    {(action==='add'||action==='question')&&(short?<p>All 2-mark questions appear in Exam Ready.</p>:<label className="block"><input name="exam" type="checkbox" defaultChecked={item.exam}/> Include in Exam Ready</label>)}
    <button className="btn-primary" disabled={busy}>{busy?'Saving…':'Save draft change'}</button>
   </form></>:<p>No matches. Clear the filter or try another edit type.</p>}
   {error&&<p role="alert" className="text-red-700">{error}</p>}
  </fieldset>}
 </div>
}
