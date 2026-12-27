import { BookOpen, ListChecks, Target } from 'lucide-react'

// Full class names are listed (not built dynamically) so Tailwind can detect them.
// Logged-out visitors who click a card are sent to sign in, then back here.
export const features = [
  {
    id: 'topic-wise',
    title: 'Topic-Wise Study',
    description: 'Learn every module step by step with clear explanations, formulas, examples and diagrams.',
    icon: BookOpen,
    to: '/library?mode=topic',
    styles: { bg: 'bg-emerald-50', icon: 'bg-emerald-100 text-emerald-700', link: 'text-emerald-700' },
  },
  {
    id: 'question-bank',
    title: 'Question Bank',
    description: 'Practice 2-mark and 8-mark questions filtered by subject, module and topic.',
    icon: ListChecks,
    to: '/library?mode=questions',
    styles: { bg: 'bg-orange-50', icon: 'bg-orange-100 text-orange-700', link: 'text-orange-700' },
  },
  {
    id: 'exam-ready',
    title: 'Exam Ready',
    description: 'Revise the most important questions right before your exam, one at a time.',
    icon: Target,
    to: '/library?mode=exam',
    styles: { bg: 'bg-rose-50', icon: 'bg-rose-100 text-rose-700', link: 'text-rose-700' },
  },
]
