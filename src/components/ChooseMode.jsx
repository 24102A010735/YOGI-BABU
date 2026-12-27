import { useRef, useId } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, ClipboardList, Target, X, ChevronRight } from 'lucide-react'

const modes = [
  ['subject','Topic-Wise Study',BookOpen,'Read each concept in order','topic'],
  ['questions','Question Bank',ClipboardList,'Choose a question to study','questions'],
  ['exam','Exam Ready',Target,'Revise selected questions','exam']
]

export default function ChooseMode({ subject, className }) {
  const dialog = useRef(null)
  const title = useId()
  const { pathname, search } = useLocation()
  const mode = new URLSearchParams(search).get('mode')
  const selected = pathname === '/library' && modes.find(entry => entry[4] === mode)
  if (selected) {
    return <Link className={className} to={'/' + selected[0] + '/' + subject.id}>
      Explore Subject
    </Link>
  }
  return <>
    <button aria-haspopup="dialog" className={className} onClick={() => dialog.current.showModal()}>Explore Subject</button>
    <dialog className="yb-dialog" ref={dialog} aria-labelledby={title}
      onClick={e => { if (e.target === dialog.current) dialog.current.close() }}>
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold text-primary-700">{subject.name}</span>
          <button aria-label="Close" className="yb-close" onClick={() => dialog.current.close()}><X size={18} /></button>
        </div>
        <h2 id={title}>Choose your study mode</h2>
        {modes.map(([path,name,Icon,hint,tone]) =>
          <Link key={path} className={'yb-choice '+tone} to={'/'+path+'/'+subject.id}>
            <Icon/><span>{name}<small>{hint}</small></span><ChevronRight/>
          </Link>)}
      </div>
    </dialog>
  </>
}
