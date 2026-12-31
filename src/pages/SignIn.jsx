import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import GoogleButton from '../components/GoogleButton'
import FormField from '../components/FormField'
import { client, useAuth } from '../context/AuthContext'

function messageFor(e) {
  if (e.status===429) return 'Too many attempts. Please wait before trying again.'
  if (e.code==='email_not_confirmed') return 'Please confirm your email first, then sign in.'
  if (e.code==='invalid_credentials') return 'Email or password incorrect. Try Google if you registered with Google.'
  if (e.code==='weak_password') return 'Choose a stronger password with a mix of letters, numbers and symbols.'
  if (e.code==='same_password') return 'Choose a different password.'
  if (e.code==='email_provider_disabled') return 'Email access is disabled. Use Google or contact the site owner.'
  if (e.code==='email_address_not_authorized') return 'Email delivery is unavailable for this address. Please use Google or contact the site owner.'
  return 'Could not complete this request. Please try again or use Google.'
}

export default function SignIn({ signup = false }) {
  const {user, signInWithGoogle, configured, error, recovering, finishRecovery} = useAuth()
  const [forgot,setForgot]=useState(false)
  const [busy,setBusy]=useState(false)
  const [warning,setWarning]=useState('')
  const [notice,setNotice]=useState('')
  const {state}=useLocation()
  const from=state?.from
  const reset=!!(user && recovering)
  const create=signup && !reset
  const newPassword=create || reset
  if(user && !reset){
    const target=from || sessionStorage.getItem('yogi_return') || '/dashboard'
    return <Navigate replace to={/^\/(library|saved|subject|exam|questions|dashboard|settings|admin|yogi-ai)(\/|\?|$)/.test(target)?target:'/dashboard'} />
  }
  const title=reset?'Choose a new password':forgot?'Reset your password':create?'Create your account':'Welcome back'
  const label=reset?'Save password':forgot?'Send reset link':create?'Create account':'Sign in'
  const redirectTo=window.location.origin+'/signin'

  async function submit(event){
    event.preventDefault()
    if (!configured || busy) return
    const form=event.currentTarget
    const data=new FormData(form)
    const name=String(data.get('name')||'').trim()
    const email=String(data.get('email')||'').trim()
    const password=String(data.get('password')||'')
    setWarning('');setNotice('')
    if(create && !name)return setWarning('Enter your name.')
    if(newPassword && password!==data.get('confirm'))return setWarning('Passwords do not match.')
    setBusy(true)
    try{
      sessionStorage.setItem('yogi_return',from||'/dashboard')
      if(reset){
        const result=await client.auth.updateUser({password})
        if(result.error) throw result.error
        finishRecovery()
      }else if(forgot){
        const result=await client.auth.resetPasswordForEmail(email,{redirectTo})
        if(result.error)throw result.error
        setNotice('If your account supports recovery, open the reset link in this browser.')
      }else if(create){
        const result=await client.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:redirectTo}})
        if(result.error)throw result.error
        if(!result.data.session){
          form.reset()
          setNotice('Check your inbox and spam folder. Open the confirmation link in this browser. Already registered? Sign in instead.')
        }
      }else{
        const result=await client.auth.signInWithPassword({email,password})
        if(result.error)throw result.error
      }
    }catch(e){setWarning(messageFor(e))}
    finally{setBusy(false)}
  }

  async function google(){
    setBusy(true);setWarning('');setNotice('')
    try{
      sessionStorage.setItem('yogi_return',from||'/dashboard')
      await signInWithGoogle()
    }finally{setBusy(false)}
  }
  const toggle=()=>{setForgot(!forgot);setWarning('');setNotice('')}
  const footer=reset?null:forgot?<button className="font-bold text-primary-700" onClick={toggle}>Back to sign in</button>:
    <>{create?'Already registered? ':'New here? '}<Link className="font-bold text-primary-700 hover:underline" state={{from}} to={create?'/signin':'/signup'}>{create?'Sign in':'Create an account'}</Link></>
  return <AuthLayout title={title} footer={footer} subtitle={reset?'Use at least 8 characters.':forgot?'Enter your account email to request a reset link.':'Use your email or continue with Google.'}>
    <form key={title} onSubmit={submit} className="space-y-4">
      {create&&<FormField id="name" name="name" label="Full name" required maxLength={100} autoComplete="name"/>}
      {!reset&&<FormField id="email" name="email" label="Email" type="email" required autoComplete="email" maxLength={254}/>}
      {!forgot&&<FormField id="password" name="password" label={reset?'New password':'Password'} type="password" required
        autoComplete={newPassword?'new-password':'current-password'} minLength={newPassword?8:undefined} placeholder={newPassword?'At least 8 characters':''}/>}
      {newPassword&&<FormField id="confirm" name="confirm" label="Confirm password" type="password" required minLength={8} autoComplete="new-password"/>}
      {!forgot&&!newPassword&&<button disabled={busy} type="button" onClick={toggle} className="text-sm font-bold text-primary-700 hover:underline">Forgot password?</button>}
      {(warning||(!notice&&error))&&<p role="alert" className="text-sm text-red-700">{warning||error}</p>}
      {notice&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
      <button disabled={busy||!configured} type="submit" className="btn-primary w-full">{busy?'Please wait…':label}</button>
    </form>
    {!reset&&!forgot&&<>
      <div className="my-4 flex items-center gap-3 text-sm text-slate-500"><hr className="flex-1"/>or<hr className="flex-1"/></div>
      <GoogleButton disabled={busy||!configured} onClick={google}/>
    </>}
  </AuthLayout>
}
