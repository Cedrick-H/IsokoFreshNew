import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { supabase, NOT_CONNECTED_MESSAGE } from '../lib/supabase'
import Field from '../components/ui/Field'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Only allow redirects to pages on this site.
const safeNext = (value) => (value && value.startsWith('/') && !value.startsWith('//') ? value : '')

export default function Login() {
  const { user, loading, signIn, signUp } = useAuth()
  const [params] = useSearchParams()
  const toast = useToast()
  const next = safeNext(params.get('next'))

  const [mode, setMode] = useState('signin')
  const [values, setValues] = useState({ fullName: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  if (loading) return <Spinner />
  if (user) return <Navigate to={next || '/account'} replace />

  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
    setErrors((er) => ({ ...er, [e.target.name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = {}
    if (mode === 'signup' && values.fullName.trim().length < 2) found.fullName = 'Please enter your full name.'
    if (!EMAIL.test(values.email.trim())) found.email = 'Please enter a valid email address.'
    if (values.password.length < 8) found.password = 'Password must be at least 8 characters.'
    setErrors(found)
    if (Object.keys(found).length) return

    if (!supabase) {
      toast.error(NOT_CONNECTED_MESSAGE)
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signin') {
        await signIn(values.email.trim(), values.password)
        toast.success('Welcome back!')
      } else {
        const { needsConfirmation } = await signUp(values.email.trim(), values.password, values.fullName.trim())
        if (needsConfirmation) setMessage('Account created. Please check your email and click the confirmation link, then sign in.')
        else toast.success('Your account is ready.')
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const tab = (value, label) => (
    <button
      type="button"
      onClick={() => { setMode(value); setErrors({}); setMessage('') }}
      aria-pressed={mode === value}
      className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${mode === value ? 'bg-forest text-cream' : 'text-charcoal/70 hover:text-forest'}`}
    >
      {label}
    </button>
  )

  return (
    <div className="container-page flex justify-center py-12 sm:py-16">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-7 shadow-sm ring-1 ring-forest/5 sm:p-10">
        <h1 className="text-center text-2xl font-bold text-forest">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h1>
        <div className="mt-6 flex rounded-full bg-cream p-1">{tab('signin', 'Sign in')}{tab('signup', 'Create account')}</div>

        {message ? (
          <p role="status" className="mt-6 rounded-2xl bg-forest/10 p-4 text-sm font-medium text-forest">{message}</p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {mode === 'signup' && <Field label="Full name" name="fullName" autoComplete="name" value={values.fullName} onChange={onChange} error={errors.fullName} />}
            <Field label="Email address" name="email" type="email" autoComplete="email" value={values.email} onChange={onChange} error={errors.email} />
            <Field label="Password" name="password" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={values.password} onChange={onChange} error={errors.password} hint={mode === 'signup' ? 'At least 8 characters.' : undefined} />
            <Button type="submit" size="lg" loading={submitting} className="w-full">{mode === 'signin' ? 'Sign in' : 'Create account'}</Button>
          </form>
        )}
      </div>
    </div>
  )
}
