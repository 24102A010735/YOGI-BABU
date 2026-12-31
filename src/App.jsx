import StudyShell from './components/StudyShell'
import Study from './pages/Study'
import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Dashboard from './pages/Dashboard'
import SubjectLibrary from './pages/SubjectLibrary'
import SubjectPage from './pages/SubjectPage'
import TopicPage from './pages/TopicPage'
import Saved from './pages/Saved'
import Settings from './pages/Settings'
import ComingSoon from './pages/ComingSoon'
import ProtectedRoute from './routes/ProtectedRoute'
import AppLayout from './components/AppLayout'

import { lazy, Suspense } from 'react'
const Admin = lazy(() => import('./pages/Admin'))

export default function App() {
  return (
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
  )
}
