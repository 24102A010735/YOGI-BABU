import { lazy, Suspense } from 'react'
import StudyShell from './components/StudyShell'
const Study = lazy(() => import('./pages/Study'))
import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
const SignIn = lazy(() => import('./pages/SignIn'))
const SignUp = lazy(() => import('./pages/SignUp'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const SubjectLibrary = lazy(() => import('./pages/SubjectLibrary'))
const SubjectPage = lazy(() => import('./pages/SubjectPage'))
const TopicPage = lazy(() => import('./pages/TopicPage'))
const Saved = lazy(() => import('./pages/Saved'))
const Settings = lazy(() => import('./pages/Settings'))
const ComingSoon = lazy(() => import('./pages/ComingSoon'))
import ProtectedRoute from './routes/ProtectedRoute'
import AppLayout from './components/AppLayout'


const Admin = lazy(() => import('./pages/Admin'))

export default function App() {
  return (
    <Suspense fallback={<p className="p-6" role="status">Loading…</p>}>
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />

      {/* Logged-in: ProtectedRoute checks auth, AppLayout adds the sidebar */}
      <Route element={<AppLayout />}><Route path="/library" element={<SubjectLibrary />} /></Route>
        <Route element={<StudyShell />}>
          <Route path="/subject/:subjectId" element={<SubjectPage />} />
          <Route path="/subject/:subjectId/topic/:topicId" element={<TopicPage />} />
        </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/questions" element={<Navigate replace to="/library" />} />
        <Route path="/exam" element={<Navigate replace to="/library" />} />
        <Route path="/questions/:subjectId" element={<Study />} />
        <Route path="/exam/:subjectId" element={<Study exam />} />
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<Suspense fallback={<p role="status">Loading…</p>}><Admin /></Suspense>} />
          <Route path="/dashboard" element={<Dashboard />} />

          
          
          <Route path="/saved" element={<Saved />} />
          <Route path="/settings" element={<Settings />} />

          {/* Placeholders until later phases replace them */}
          <Route
            path="/yogi-ai"
            element={<ComingSoon title="Yogi AI" message="Your AI study helper is on the way." />}
          />
          
          
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  )
}
