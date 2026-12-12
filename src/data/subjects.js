import { Binary, Brain, Workflow, Network, Database, Cpu, Bot, TrendingUp } from 'lucide-react'

// MOCK DATA. Phase 5 replaces this with the Supabase "subjects" table.
// "progress" is a placeholder; real progress will come from the "progress" table.
export const subjects = [
  { id: 'compiler-design', name: 'Compiler Design', icon: Binary, modules: 5, progress: 10,
    styles: { icon: 'bg-violet-100 text-violet-700' } },
  { id: 'machine-learning', name: 'Machine Learning', icon: Brain, modules: 5, progress: 40,
    styles: { icon: 'bg-emerald-100 text-emerald-700' } },
  { id: 'software-engineering', name: 'Software Engineering', icon: Workflow, modules: 5, progress: 0,
    styles: { icon: 'bg-orange-100 text-orange-700' } },
  { id: 'computer-networks', name: 'Computer Networks', icon: Network, modules: 5, progress: 20,
    styles: { icon: 'bg-sky-100 text-sky-700' } },
  { id: 'database-management', name: 'Database Management', icon: Database, modules: 5, progress: 55,
    styles: { icon: 'bg-rose-100 text-rose-700' } },
  { id: 'operating-systems', name: 'Operating Systems', icon: Cpu, modules: 5, progress: 65,
    styles: { icon: 'bg-amber-100 text-amber-700' } },
  { id: 'robotics', name: 'Robotics', icon: Bot, modules: 5, progress: 0,
    styles: { icon: 'bg-teal-100 text-teal-700' } },
  { id: 'data-analytics', name: 'Data Analytics', icon: TrendingUp, modules: 5, progress: 5,
    styles: { icon: 'bg-indigo-100 text-indigo-700' } },
]

// What a brand-new user sees as "saved" so the Dashboard and Saved page are not empty.
export const seedSavedSubjectIds = ['operating-systems', 'machine-learning', 'computer-networks']

export const seedSavedQuestions = [
  { id: 'q-os-1', subjectId: 'operating-systems', subject: 'Operating Systems', marks: 8,
    text: 'Explain the process states and the transitions between them with a neat diagram.' },
  { id: 'q-os-2', subjectId: 'operating-systems', subject: 'Operating Systems', marks: 2,
    text: 'Define a deadlock. List the four necessary conditions.' },
  { id: 'q-cn-1', subjectId: 'computer-networks', subject: 'Computer Networks', marks: 8,
    text: 'Compare the OSI and TCP/IP reference models.' },
  { id: 'q-ml-1', subjectId: 'machine-learning', subject: 'Machine Learning', marks: 2,
    text: 'What is overfitting? How can it be reduced?' },
  { id: 'q-dbms-1', subjectId: 'database-management', subject: 'Database Management', marks: 8,
    text: 'Explain the normal forms up to BCNF with suitable examples.' },
]
