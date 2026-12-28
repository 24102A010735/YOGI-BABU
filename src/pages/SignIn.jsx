import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import GoogleButton from '../components/GoogleButton'
import { useAuth } from '../context/AuthContext'

export default function SignIn({ signup = false }) {
  const { user, signInWithGoogle, error, configured } = useAuth()
  const [busy,setBusy] = useState(false)
  const from = useLocation().state?.from
  if (user) {
    const target = sessionStorage.getItem('yogi_return') || '/dashboard'
    return <Navigate replace to={/^\/(library|saved|subject|exam|questions|dashboard|settings|yogi-ai)(\/|\?|$)/.test(target) ? target : '/dashboard'} />
  }
  async function start() {
    setBusy(true)
    try {
      sessionStorage.setItem('yogi_return',from || '/dashboard')
      await signInWithGoogle()
    } finally {setBusy(false)}
  }
  return <AuthLayout title={signup ? 'Create your account' : 'Welcome back'}
    subtitle="Continue with your Gmail account."
    footer={<>{signup ? 'Already registered? ' : 'New here? '}<Link className="font-bold text-primary-700 hover:underline" state={{from}} to={signup?'/signin':'/signup'}>{signup?'Sign in':'Create an account'}</Link></>}>
    {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
    <GoogleButton onClick={start} disabled={busy || !configured} />
  </AuthLayout>
}
