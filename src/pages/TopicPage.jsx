import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from 'lucide-react'
import { useAsync } from '../lib/useAsync'
import { fetchCurriculum, fetchTopicContent } from '../lib/api'
import { flattenTopics } from '../lib/curriculum'
import { useProgress } from '../context/ProgressContext'
import Breadcrumbs from '../components/Breadcrumbs'
import TopicNav from '../components/TopicNav'
import Reading,{ResumeMarker} from '../components/Reading'
import {splitTopic} from '../lib/api'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'

export default function TopicPage() {
  const { subjectId, topicId } = useParams()
  // The outline loads once per subject; the notes reload for every topic.
  const curriculum = useAsync(() => fetchCurriculum(subjectId), [subjectId])
  const content = useAsync(() => fetchTopicContent(subjectId, topicId), [subjectId, topicId])
  const { isCompleted, toggleCompleted } = useProgress()

  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('topic-reading')?.scrollTo(0, 0)
  }, [topicId])

  if (curriculum.error) return <ErrorState message={curriculum.error} onRetry={curriculum.reload} />
  if (curriculum.loading) return <PageSkeleton />
  if (!curriculum.data) {
    return (
      <EmptyState
        title="Subject not found"
        message="We couldn't find that subject."
        action={<Link to="/library" className="btn-primary">Back to Subject Library</Link>}
      />
    )
  }

  const { subject, modules } = curriculum.data
  const flat = flattenTopics(modules)
  const index = flat.findIndex((t) => t.id === topicId)
  if (index === -1) {
    return (
      <EmptyState
        title="Topic not found"
        message="We couldn't find that topic in this subject."
        action={<Link to={`/subject/${subject.id}`} className="btn-primary">Back to {subject.name}</Link>}
      />
    )
  }

  const topic = flat[index]
  const prev = flat[index - 1]
  const next = flat[index + 1]
  const done = isCompleted(subject.id, topic.id)

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Subject Library', to: '/library' },
          { label: subject.name, to: `/subject/${subject.id}` },
          { label: topic.title },
        ]}
      />

      <div className="topic-grid grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <TopicNav subject={subject} modules={modules} currentTopicId={topic.id} />

        <article id="topic-reading" tabIndex={0} aria-label="Topic explanation" className="min-w-0 space-y-6">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-wide text-emerald-700">
                Module {topic.moduleRoman} · Topic {index + 1} of {flat.length}
              </p>
              <h1 className="mt-1 text-3xl font-extrabold text-slate-900">{topic.title}</h1>
              <p className="mt-1 font-semibold text-slate-500">{topic.moduleTitle}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleCompleted(subject.id, topic.id)}
              aria-pressed={done}
              className={done ? 'btn border-2 border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700' : 'btn-outline'}
            >
              {done ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <Circle className="h-5 w-5" aria-hidden="true" />}
              {done ? 'Completed' : 'Mark as completed'}
            </button>
          </header>

          {content.error ? (
            <ErrorState message={content.error} onRetry={content.reload} />
          ) : content.loading ? (
            <ContentSkeleton />
          ) : content.data ? (
            <div className="card p-6"><Reading key={topicId} blocks={content.data.blocks}/>
              <ResumeMarker key={"resume-"+topicId} position={{subject:subjectId,mode:'topic',...splitTopic(topicId)}}/></div>
          ) : (
            <EmptyState
              title="Notes are coming soon"
              message="We're still writing the notes for this topic. Use Next to keep going, or come back later."
            />
          )}

          {/* Previous / Next */}
          <nav aria-label="Topic navigation" className="flex flex-col justify-between gap-3 border-t border-primary-100 pt-6 sm:flex-row">
            {prev ? (
              <Link to={`/subject/${subject.id}/topic/${prev.id}`} className="btn-outline justify-start text-left">
                <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span><span className="block text-xs font-bold text-slate-500">Previous</span>{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`/subject/${subject.id}/topic/${next.id}`} className="btn-primary justify-end text-right">
                <span><span className="block text-xs font-bold text-primary-100">Next</span>{next.title}</span>
                <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </Link>
            ) : (
              <Link to={`/subject/${subject.id}`} className="btn-primary">Back to {subject.name}</Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  )
}

function ContentSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden="true">
      <div className="h-24 rounded-card bg-slate-200" />
      <div className="h-56 rounded-card bg-slate-200" />
      <div className="h-48 rounded-card bg-slate-200" />
    </div>
  )
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden="true">
      <div className="h-4 w-64 rounded bg-slate-200" />
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <div className="card hidden h-96 lg:block" />
        <ContentSkeleton />
      </div>
    </div>
  )
}
