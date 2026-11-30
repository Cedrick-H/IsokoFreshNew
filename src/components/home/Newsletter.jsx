import { useState } from 'react'
import { Mail } from 'lucide-react'
import Button from '../ui/Button'
import { useToast } from '../../context/ToastContext'
import { supabase, NOT_CONNECTED_MESSAGE } from '../../lib/supabase'
import { subscribeToNewsletter } from '../../lib/api'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const toast = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const value = email.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(value)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')

    if (!supabase) {
      toast.error(NOT_CONNECTED_MESSAGE)
      return
    }

    setLoading(true)
    try {
      await subscribeToNewsletter(value) // an email that is already subscribed counts as success
      setDone(true)
      setEmail('')
      toast.success('Thank you for subscribing!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="container-page pb-16 pt-4 sm:pb-20">
      <div className="rounded-[2rem] bg-sun p-8 text-charcoal sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
        <div className="max-w-md">
          <h2 className="text-2xl font-bold sm:text-3xl">Get fresh offers in your inbox</h2>
          <p className="mt-3 text-charcoal/80">New products and weekly deals. No spam, unsubscribe any time.</p>
        </div>

        {done ? (
          <p className="mt-6 rounded-2xl bg-white/60 px-6 py-4 font-semibold lg:mt-0">You are on the list. Thank you!</p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 w-full max-w-md lg:mt-0">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address"
                  aria-invalid={Boolean(error)}
                  className="w-full rounded-full border-2 border-transparent bg-white py-3.5 pl-11 pr-4 text-sm placeholder:text-charcoal/40"
                />
              </div>
              <Button type="submit" loading={loading}>Subscribe</Button>
            </div>
            {error && <p role="alert" className="mt-2 pl-4 text-sm font-semibold text-red-800">{error}</p>}
          </form>
        )}
      </div>
    </section>
  )
}
