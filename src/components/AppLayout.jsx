import { Brand } from './StudyShell'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../lib/useAsync'
import { api } from '../lib/api'
import Sidebar from './Sidebar'

// Shell for all logged-in pages: sidebar on desktop, top bar + drawer on mobile.
export default function AppLayout() {
  const { user } = useAuth()
  const me = useAsync(async () => user ? api('/me') : null, [user?.id])
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  // Close the drawer after navigating
  useEffect(() => setOpen(false), [pathname])

  // Close the drawer with the Escape key
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-screen bg-primary-50/40">
      <Sidebar staff={['owner','admin'].includes(me.data?.role)} open={open} onClose={() => setOpen(false)} />

      <div className="lg:pl-64">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-primary-100 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-xl p-2 text-primary-700"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="sidebar"
          >
            <Menu />
          </button>
          <Brand />
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
          <Outlet context={me} />
        </main>
      </div>
    </div>
  )
}
