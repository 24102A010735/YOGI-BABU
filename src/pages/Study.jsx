import {useEffect,useRef} from 'react'
import {Link,useSearchParams,useParams} from 'react-router-dom'
import {ClipboardList, Target, ArrowLeft, ArrowRight, Search, ChevronRight} from 'lucide-react'
import {StudyHeader,Assistant} from '../components/StudyShell'
import {api,fetchSubjects,roman} from '../lib/api'
import {useAsync} from '../lib/useAsync'
import Reading,{ResumeMarker} from '../components/Reading'
import ErrorState from '../components/ErrorState'
import './study.css'

function Answer({q,subject,mode}){
  const result=useAsync(()=>api('/subjects/'+subject+'/modules/'+q.module+'/questions/'+q.number+'?mode='+mode),[subject,q.id,mode])
  if(result.loading)return <p>Loading answer…</p>
  if(result.error)return <ErrorState message={result.error} onRetry={result.reload}/>
  const figures=(result.data.figures||[]).map(x=>typeof x==='string'?{type:'image',src:x}:{...x,type:'image'})
  return <><Reading blocks={[...figures,...result.data.blocks]}/>
    <ResumeMarker position={{subject,module:q.module,mode,question:q.number}}/></>
}
export default function Study({exam=false}){
  const {subjectId}=useParams()
  const [p,set]=useSearchParams()

  const title=exam?'Exam Ready':'Question Bank'
  const mode=exam?'exam':'questions'
  const Icon=exam?Target:ClipboardList
  const order=!exam&&['priority','topic'].includes(p.get('order'))?p.get('order'):'original'
  const result=useAsync(()=>Promise.all([fetchSubjects(),api('/subjects/'+subjectId+'/questions?mode='+mode+'&order='+order)]),[subjectId,mode,order])
  const subject=result.data?.[0].find(s=>s.id===subjectId)
  const list=(result.data?.[1]||[]).map(q=>({...q,id:q.module+'-'+q.question,number:q.question,text:q.prompt}))
  const modules=[...new Set(list.map(q=>q.module))].sort((a,b)=>a-b)
  const module=Number(p.get('module'))||list[0]?.module
  const marks=Number(p.get('marks'))||list.find(q=>q.module===module)?.marks||8
  const search=p.get('search')||''
  const visible=list.filter(q=>search.trim()?
    (q.text+' Q'+q.number).toLowerCase().includes(search.trim().toLowerCase()):
    q.module===module && q.marks===marks)
  const index=list.findIndex(q=>q.id===p.get('q'))
  const question=list[index]
  const heading=useRef(null)
  function change(values,replace=true){
    const next=new URLSearchParams(p)
    for(const [k,v] of Object.entries(values)) v?next.set(k,v):next.delete(k)
    set(next,{replace})
  }
  function open(q){
    if(q) change({q:q.id,module:q.module,marks:q.marks},!!question)
  }
  useEffect(()=>{
    window.scrollTo(0,0)
    heading.current?.focus({preventScroll:true})
  },[question?.id,subjectId,exam])
  const back=()=>change({q:null})
  const nav=<div className="yb-actions">
    <button disabled={index<=0} onClick={()=>open(list[index-1])}><ArrowLeft/> Previous</button>
    {index===list.length-1?<button className="primary" onClick={back}>Back to Questions</button>:
    <button className="primary" onClick={()=>open(list[index+1])}>Next <ArrowRight/></button>}
  </div>
  return <div className={'yb-study '+mode}>
    <StudyHeader>
    {question?<button onClick={back}><ArrowLeft/> Back to Questions</button>:
    <Link to={'/library?mode='+mode}><ArrowLeft/> Back to Subjects</Link>}</StudyHeader>
    <main>
    {result.loading?<p>Loading questions…</p>:result.error?<ErrorState message={result.error} onRetry={result.reload}/>:<>
    <div className="yb-title"><i><Icon/></i><div><strong>{title}</strong>
    <h1 ref={heading} tabIndex={-1}>{subject?.name || subject?.title || subject?.label || 'Subject unavailable'}</h1></div></div>
    {!list.length?<section><h2>No questions available yet</h2>
    <Link to={'/library?mode='+mode}>Choose another subject</Link></section>:
    question?<section key={question.id}>
      <div className="yb-row"><strong>Module {roman(question.module)} &middot; {question.marks} marks &middot; Practice</strong>{nav}</div>
      <article>

        <h2>Q{question.number}. {question.text}</h2>
        <Answer q={question} subject={subjectId} mode={mode}/>
      </article>
      <div className="yb-row"><button onClick={back}>Back to Questions</button>{nav}</div>
    </section>:<section>
      <div className="yb-row"><div><h2>{exam?'Important questions':'Choose a question'}</h2>
      <p>{exam?'Study 8-mark questions across all modules first, then 2-mark questions.':'Open any question or start with the first one shown.'}</p></div>
      <button className="primary" disabled={!visible.length} onClick={()=>open(visible[0])}>Start Studying <ArrowRight/></button></div>
      <div className="yb-row controls"><label><Search/><input type="search" placeholder="Search across modules" aria-label="Search questions" value={search} onChange={e=>change({search:e.target.value})}/></label>
      {!exam&&<select aria-label="Question order" value={p.get('order')||'original'} onChange={e=>change({order:e.target.value})}>
      <option value="original">Original order</option><option value="priority">Priority order</option><option value="topic">Topic order</option></select>}</div>
      {!search.trim()&&<>
        <div className="yb-tabs">{modules.map((r)=><button key={r} aria-pressed={module===r} onClick={()=>change({module:r,marks:null})}>Module {roman(r)} <span>{list.filter(q=>q.module===r).length}</span></button>)}</div>
        <div className="yb-tabs">{[8,2].map(m=><button key={m} aria-pressed={marks===m} onClick={()=>change({marks:m})}>{m} Marks</button>)}</div>
      </>}
      {visible.map(q=><button className="yb-item" key={q.id} onClick={()=>open(q)}>
        <b>Q{q.number}</b><span><small>Module {roman(q.module)} &middot; {q.marks} marks</small>{q.text}</span><ChevronRight/></button>)}
      {!visible.length&&<p>No matching questions. Try another search or module.</p>}
    </section>}
    {subject?.title?.endsWith('(Demo)')&&<footer>Independent practice set &middot; Sample questions and priorities for demonstration</footer>}
    </>}
    </main>
    <Assistant />
  </div>
}