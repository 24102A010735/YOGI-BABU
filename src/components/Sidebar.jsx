import { Brand } from './StudyShell'
import { NavLink, useLocation } from 'react-router-dom'
import { Home, Library, Sparkles, Bookmark, Settings, LogOut, X, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/library', label: 'Subject Library', icon: Library },
  { to: '/yogi-ai', label: 'Yogi AI', icon: Sparkles },
  { to: '/saved', label: 'Saved', icon: Bookmark },
  { to: '/settings', label: 'Settings', icon: Settings },
]

// Fixed on desktop (lg+). On mobile it slides in over the page; "open" controls that.
export default function Sidebar({ staff, open, onClose }) {
  const { user, signOut } = useAuth()
  const menu = staff ? [...links, {to:'/admin', label:'Admin dashboard', icon:ShieldCheck}] : links
  const { pathname } = useLocation()

  return (
    <>
      {/* Dark backdrop behind the mobile drawer */}
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} aria-hidden="true" />}

      <aside
        id="sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto border-r border-primary-100 bg-white p-4 transition-transform
          ${open ? 'translate-x-0' : 'invisible -translate-x-full lg:visible lg:translate-x-0'}`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Brand />
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-500 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Primary" className="flex flex-1 flex-col gap-1">
          {menu.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={!user && to==='/dashboard' ? '/' : to}
              aria-current={to === '/library' && pathname.startsWith('/subject/') ? 'page' : undefined}
              className={({ isActive }) => {
                // Subject pages belong to the Subject Library
                const active = isActive || (to === '/library' && pathname.startsWith('/subject/'))
                return `flex items-center gap-3 rounded-2xl px-4 py-3 font-bold transition ${
                  active ? 'bg-primary-600 text-white shadow-soft' : 'text-slate-600 hover:bg-primary-50 hover:text-primary-700'
                }`
              }}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        {user ? <div className="mt-4 rounded-2xl bg-primary-50 p-3">
          <p className="truncate text-sm font-extrabold text-slate-900">{user.name}</p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
          <button type="button" onClick={signOut} className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-primary-700 hover:underline">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
          </button>
        </div> : <NavLink className="btn-primary" to="/signin">Sign in</NavLink>}
      </aside>
    </>
  )
}
