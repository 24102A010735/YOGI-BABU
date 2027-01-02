import { useEffect, useState } from 'react'
import { Link, Outlet, useParams, useLocation } from 'react-router-dom'
import { ArrowLeft, Bot } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function Brand() {
  const { user } = useAuth()
  return <Link className="yb-home" to={user ? '/dashboard' : '/'} aria-label="Yogi Babu home">
    <img src="/favicon.svg?owl=1" width="36" height="36" className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" alt="" /> Yogi Babu
  </Link>
}

export function StudyHeader({ children }) {
  return <header className="yb-head"><Brand />{children}</header>
}

export function Assistant() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.key])
  return <>
    {open && <aside className="yb-note" role="status">Yogi AI is coming soon.</aside>}
    <button className="yb-float" type="button" aria-label="Yogi AI" aria-expanded={open}
      onClick={() => setOpen(!open)} onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
      <Bot aria-hidden="true" />
    </button>
  </>
}

export default function StudyShell() {
  const { subjectId, topicId } = useParams()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [subjectId, topicId])
  return <div className={'yb-topic' + (topicId ? ' reading' : '')}>
    <StudyHeader>
      <Link to={topicId ? '/subject/' + subjectId : '/library?mode=topic'}>
        <ArrowLeft size={19} /> {topicId ? 'Back to Topics' : 'Back to Subjects'}
      </Link>
    </StudyHeader>
    <main><Outlet /></main>
    <Assistant />
  </div>
}
