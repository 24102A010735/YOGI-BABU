import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

// Public top navbar (landing page). The logged-in layout gets a Sidebar in Phase 2.
export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-primary-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6" aria-label="Main">
        <Link to="/" className="flex items-center gap-2 rounded-xl text-xl font-extrabold text-primary-700">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">Y</span>
          Yogi Babu
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-3 md:flex">
          <a href="/#features" className="rounded-xl px-3 py-2 font-semibold text-slate-600 hover:text-primary-700">
            Features
          </a>
          <Link to="/signin" className="btn-outline !py-2">Sign in</Link>
          <Link to="/signup" className="btn-primary !py-2">Get Started</Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="rounded-xl p-2 text-primary-700 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="flex flex-col gap-2 border-t border-primary-100 px-4 pb-4 pt-2 md:hidden">
          <a href="/#features" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2 font-semibold text-slate-700">
            Features
          </a>
          <Link to="/signin" className="btn-outline">Sign in</Link>
          <Link to="/signup" className="btn-primary">Get Started</Link>
        </div>
      )}
    </header>
  )
}
