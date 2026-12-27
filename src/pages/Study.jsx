import {useEffect,useRef} from 'react'
import {Link,useSearchParams,useParams} from 'react-router-dom'
import {ClipboardList, Target, ArrowLeft, ArrowRight, Search, ChevronRight} from 'lucide-react'
import {StudyHeader,Assistant} from '../components/StudyShell'
import {subjects} from '../data/subjects'
import {compiler,makeBank,ordered} from '../data/bank.mjs'
import './study.css'

const roman=['I','II','III','IV','V']
const empty=[]
const bank=makeBank(compiler)
export default function Study({exam=false}){
  const {subjectId}=useParams()
  const [p,set]=useSearchParams()
  const subject=subjects.find(s=>String(s.id)===subjectId)
  const title=exam?'Exam Ready':'Question Bank'
  const mode=exam?'exam':'questions'
  const Icon=exam?Target:ClipboardList
  const rows=/compiler design/i.test(subject?.name || subject?.title || subject?.label || '')?bank:empty
  const list=ordered(rows,exam,p.get('order'))
  const module=Number(p.get('module'))||1
  const marks=Number(p.get('marks'))===2?2:8
  const search=p.get('search')||''
  const visible=list.filter(q=>search.trim()?
    (q.text+' '+q.topic+' Q'+q.number).toLowerCase().includes(search.trim().toLowerCase()):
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
    if(q) change({q:q.id},!!question)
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
    <div className="yb-title"><i><Icon/></i><div><strong>{title}</strong>
    <h1 ref={heading} tabIndex={-1}>{subject?.name || subject?.title || subject?.label || 'Subject unavailable'}</h1></div></div>
    {!rows.length?<section><h2>No questions available yet</h2><p>Choose Compiler Design to try the practice set.</p>
    <Link to={'/library?mode='+mode}>Choose another subject</Link></section>:
    question?<section key={question.id}>
      <div className="yb-row"><strong>Module {roman[question.module-1]} &middot; {question.marks} marks &middot; Practice</strong>{nav}</div>
      <article>
        <small>{question.topic}</small>
        <h2>Q{question.number}. {question.text}</h2>
        {question.answer.map((a,i)=> {
          if(typeof a==='string') return <p key={i}>{a}</p>
          if(a.table) return <div key={i} className="yb-table"><table><tbody>{a.table.map((r,j)=><tr key={j}>{r.map((v,k)=>j?<td key={k}>{v}</td>:<th key={k}>{v}</th>)}</tr>)}</tbody></table></div>
          if(a.image) return <img key={i} src={a.image} alt={a.alt}/>
          if(a.code) return <pre key={i}>{a.code}</pre>
          return <p key={i}><b>{a.formula}</b></p>
        })}
        {question.example && <pre>{question.example}</pre>}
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
        <div className="yb-tabs">{roman.map((r,i)=><button key={r} aria-pressed={module===i+1} onClick={()=>change({module:i+1})}>Module {r} <span>{list.filter(q=>q.module===i+1).length}</span></button>)}</div>
        <div className="yb-tabs">{[8,2].map(m=><button key={m} aria-pressed={marks===m} onClick={()=>change({marks:m})}>{m} Marks</button>)}</div>
      </>}
      {visible.map(q=><button className="yb-item" key={q.id} onClick={()=>open(q)}>
        <b>Q{q.number}</b><span><small>Module {roman[q.module-1]} &middot; {q.topic} &middot; {q.marks} marks</small>{q.text}</span><ChevronRight/></button>)}
      {!visible.length&&<p>No matching questions. Try another search or module.</p>}
    </section>}
    {rows.length>0&&<footer>Independent practice set &middot; Sample questions and priorities for demonstration</footer>}
    </main>
    <Assistant />
  </div>
}