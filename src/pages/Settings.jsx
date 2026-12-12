import { useAuth } from '../context/AuthContext'

export default function Settings() {
  const { user, signOut } = useAuth()
  return (
    <div className="max-w-xl space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900">Settings</h1>
        <p className="mt-1 text-slate-600">Your account details.</p>
      </header>

      <section className="card space-y-4 p-6" aria-label="Profile">
        <div>
          <p className="text-sm font-bold text-slate-500">Name</p>
          <p className="text-lg font-extrabold text-slate-900">{user.name}</p>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-500">Email</p>
          <p className="text-lg font-extrabold text-slate-900">{user.email}</p>
        </div>
        <button type="button" onClick={signOut} className="btn-outline">Sign out</button>
      </section>
    </div>
  )
}
