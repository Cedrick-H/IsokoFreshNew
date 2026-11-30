import { useState } from 'react'
import { Mail, Phone, MapPin, MessageCircle, CheckCircle2 } from 'lucide-react'
import { SITE, whatsappLink } from '../lib/config'
import { sendContactMessage } from '../lib/api'
import { supabase, NOT_CONNECTED_MESSAGE } from '../lib/supabase'
import { useToast } from '../context/ToastContext'
import Field from '../components/ui/Field'
import Button from '../components/ui/Button'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Contact() {
  const toast = useToast()
  const [values, setValues] = useState({ name: '', email: '', phone: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const wa = whatsappLink()

  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
    setErrors((er) => ({ ...er, [e.target.name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = {}
    if (values.name.trim().length < 2) found.name = 'Please enter your name.'
    if (!EMAIL.test(values.email.trim())) found.email = 'Please enter a valid email address.'
    if (values.phone && !/^\+?[0-9 ()-]{9,18}$/.test(values.phone.trim())) found.phone = 'Enter a valid phone number or leave it empty.'
    if (values.message.trim().length < 10) found.message = 'Please write a message of at least 10 characters.'
    if (values.message.length > 2000) found.message = 'Please keep your message under 2000 characters.'
    setErrors(found)
    if (Object.keys(found).length) return

    if (!supabase) {
      toast.error(NOT_CONNECTED_MESSAGE)
      return
    }
    setSending(true)
    try {
      await sendContactMessage({ name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(), message: values.message.trim() })
      setSent(true)
      toast.success('Message sent. We will get back to you soon.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  const mapsUrl = SITE.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.address)}` : ''
  const details = [
    SITE.phone && { icon: Phone, label: 'Call us', value: SITE.phone, href: `tel:${SITE.phone.replace(/\s/g, '')}` },
    SITE.email && { icon: Mail, label: 'Email us', value: SITE.email, href: `mailto:${SITE.email}` },
    SITE.address && { icon: MapPin, label: 'Find us', value: SITE.address, href: mapsUrl, external: true },
  ].filter(Boolean)

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold text-forest sm:text-4xl">Contact us</h1>
        <p className="mt-3 text-charcoal/70">Questions about an order or our products? Send us a message and we will reply as soon as we can.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
        <div className="space-y-4">
          {details.map(({ icon: Icon, label, value, href, external }) => (
            <a key={label} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className="flex items-center gap-4 rounded-card bg-white p-5 ring-1 ring-forest/5 transition hover:shadow-md">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest/10 text-forest"><Icon className="h-5 w-5" /></span>
              <span className="min-w-0">
                <span className="block text-sm text-charcoal/60">{label}</span>
                <span className="block break-words font-semibold">{value}</span>
              </span>
            </a>
          ))}
          {wa && (
            <Button href={wa} target="_blank" rel="noreferrer" variant="primary" size="lg" className="w-full">
              <MessageCircle className="h-5 w-5" /> Chat with us on WhatsApp
            </Button>
          )}
          {mapsUrl && (
            <iframe
              title="Map showing our location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.address)}&output=embed`}
              loading="lazy"
              className="h-64 w-full rounded-card border-0 ring-1 ring-forest/10"
            />
          )}
          {!details.length && !wa && <p className="text-sm text-charcoal/60">Use the form to send us a message.</p>}
        </div>

        <div className="rounded-[2rem] bg-white p-6 ring-1 ring-forest/5 sm:p-10">
          {sent ? (
            <div className="flex flex-col items-center py-10 text-center">
              <CheckCircle2 className="h-14 w-14 text-forest" />
              <h2 className="mt-4 text-xl font-bold text-forest">Thank you!</h2>
              <p className="mt-2 text-charcoal/70">Your message has been sent.</p>
              <Button variant="outline" className="mt-6" onClick={() => { setSent(false); setValues({ name: '', email: '', phone: '', message: '' }) }}>Send another message</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
              <Field label="Your name" name="name" autoComplete="name" value={values.name} onChange={onChange} error={errors.name} />
              <Field label="Email address" name="email" type="email" autoComplete="email" value={values.email} onChange={onChange} error={errors.email} />
              <Field className="sm:col-span-2" label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={onChange} error={errors.phone} />
              <Field className="sm:col-span-2" label="Message" name="message" as="textarea" rows={5} value={values.message} onChange={onChange} error={errors.message} />
              <Button type="submit" size="lg" loading={sending} className="sm:col-span-2">Send message</Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
