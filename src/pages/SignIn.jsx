import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import FormField from '../components/FormField'
import GoogleButton from '../components/GoogleButton'
import { useAuth } from '../context/AuthContext'
import { validateEmail, validatePassword } from '../lib/validators'

export default function SignIn() {
  const { user, signIn, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/dashboard'

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={redirectTo} replace />

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' }) // clear field error while typing
    setServerError('')
  }

  const run = async (action) => {
    setLoading(true)
    setServerError('')
    try {
      await action()
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const next = { email: validateEmail(form.email), password: validatePassword(form.password) }
    setErrors(next)
    if (next.email || next.password) return
    run(() => signIn(form))
  }

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to continue your study journey."
      footer={<>New here? <Link to="/signup" className="font-bold text-primary-700 hover:underline">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {serverError}
          </div>
        )}
        <FormField id="email" name="email" type="email" label="Email" autoComplete="email"
          placeholder="you@college.edu" value={form.email} onChange={onChange} error={errors.email} />
        <FormField id="password" name="password" type="password" label="Password" autoComplete="current-password"
          placeholder="Your password" value={form.password} onChange={onChange} error={errors.password} />
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-slate-500">
        <span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" />
      </div>
      <GoogleButton disabled={loading} onClick={() => run(signInWithGoogle)} />
    </AuthLayout>
  )
}
