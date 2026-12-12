import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import FormField from '../components/FormField'
import GoogleButton from '../components/GoogleButton'
import { useAuth } from '../context/AuthContext'
import { validateConfirm, validateEmail, validateName, validatePassword } from '../lib/validators'

export default function SignUp() {
  const { user, signUp, signInWithGoogle } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setServerError('')
  }

  const run = async (action) => {
    setLoading(true)
    setServerError('')
    try {
      await action()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const next = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: validateConfirm(form.password, form.confirm),
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    run(() => signUp(form))
  }

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join Yogi Babu and start studying smarter."
      footer={<>Already have an account? <Link to="/signin" className="font-bold text-primary-700 hover:underline">Sign in</Link></>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {serverError}
          </div>
        )}
        <FormField id="name" name="name" label="Full name" autoComplete="name"
          placeholder="Your name" value={form.name} onChange={onChange} error={errors.name} />
        <FormField id="email" name="email" type="email" label="Email" autoComplete="email"
          placeholder="you@college.edu" value={form.email} onChange={onChange} error={errors.email} />
        <FormField id="password" name="password" type="password" label="Password" autoComplete="new-password"
          placeholder="At least 8 characters" value={form.password} onChange={onChange} error={errors.password} />
        <FormField id="confirm" name="confirm" type="password" label="Confirm password" autoComplete="new-password"
          placeholder="Repeat your password" value={form.confirm} onChange={onChange} error={errors.confirm} />
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-slate-500">
        <span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" />
      </div>
      <GoogleButton disabled={loading} onClick={() => run(signInWithGoogle)} />
    </AuthLayout>
  )
}
