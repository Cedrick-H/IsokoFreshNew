import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Banknote, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useToast } from '../context/ToastContext'
import { placeOrder } from '../lib/api'
import { SITE } from '../lib/config'
import { formatPrice } from '../lib/format'
import Field from '../components/ui/Field'
import Button from '../components/ui/Button'
import StateMessage from '../components/ui/StateMessage'

const validate = (v) => {
  const errors = {}
  if (v.fullName.trim().length < 2) errors.fullName = 'Please enter your full name.'
  if (!/^\+?[0-9 ()-]{9,18}$/.test(v.phone.trim())) errors.phone = 'Enter a valid phone number, for example +250 788 000 000.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) errors.email = 'Please enter a valid email address.'
  if (v.address.trim().length < 5) errors.address = 'Please enter your delivery address.'
  if (v.instructions.length > 500) errors.instructions = 'Please keep instructions under 500 characters.'
  return errors
}

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const { user, profile } = useAuth()
  const { reload } = useCatalog()
  const toast = useToast()
  const navigate = useNavigate()

  const [values, setValues] = useState({ fullName: '', phone: '', email: '', address: '', instructions: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Pre-fill details for people who are signed in (only fields they have not typed yet).
  useEffect(() => {
    if (!user) return
    setValues((v) => ({ ...v, email: v.email || user.email || '', fullName: v.fullName || profile?.full_name || '' }))
  }, [user, profile])

  const total = subtotal + SITE.deliveryFee
  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
    setErrors((er) => ({ ...er, [e.target.name]: undefined }))
  }

  if (items.length === 0)
    return (
      <div className="container-page py-16">
        <StateMessage icon={ShoppingBag} title="Your cart is empty" text="Add some products before checking out." actionLabel="Go to the shop" to="/shop" />
      </div>
    )

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length) {
      toast.error('Please check the highlighted fields.')
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setSubmitting(true)
    try {
      const order = await placeOrder(
        { full_name: values.fullName, phone: values.phone, email: values.email, address: values.address, instructions: values.instructions },
        items,
      )
      clearCart()
      reload() // stock has changed, so refresh the product list
      navigate(`/order-success?ref=${encodeURIComponent(order.reference)}`, { replace: true })
    } catch (err) {
      setFormError(err.message)
      toast.error(err.message)
      reload()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="mb-8 text-3xl font-bold text-forest sm:text-4xl">Checkout</h1>

      <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div className="space-y-6">
          <section className="rounded-card bg-white p-6 ring-1 ring-forest/5 sm:p-8">
            <h2 className="mb-5 text-lg font-bold text-forest">Your details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field className="sm:col-span-2" label="Full name" name="fullName" autoComplete="name" value={values.fullName} onChange={onChange} error={errors.fullName} />
              <Field label="Phone number" name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={onChange} error={errors.phone} />
              <Field label="Email address" name="email" type="email" autoComplete="email" value={values.email} onChange={onChange} error={errors.email} />
              <Field className="sm:col-span-2" label="Delivery address" name="address" as="textarea" rows={3} autoComplete="street-address" placeholder="Area, street, house number or landmark" value={values.address} onChange={onChange} error={errors.address} />
              <Field className="sm:col-span-2" label="Delivery instructions (optional)" name="instructions" as="textarea" rows={2} placeholder="For example: call when you arrive" value={values.instructions} onChange={onChange} error={errors.instructions} />
            </div>
            {!user && (
              <p className="mt-5 text-sm text-charcoal/70">
                Have an account? <Link to="/login?next=/checkout" className="font-semibold text-forest underline underline-offset-4">Sign in</Link> to see your orders later.
              </p>
            )}
          </section>

          <section className="rounded-card bg-white p-6 ring-1 ring-forest/5 sm:p-8">
            <h2 className="mb-5 text-lg font-bold text-forest">Payment method</h2>
            <label className="flex items-start gap-4 rounded-2xl border-2 border-forest bg-forest/5 p-4">
              <input type="radio" name="payment" checked readOnly className="mt-1 h-5 w-5 accent-forest" />
              <span>
                <span className="flex items-center gap-2 font-semibold"><Banknote className="h-5 w-5 text-forest" /> Cash on delivery</span>
                <span className="mt-1 block text-sm text-charcoal/70">Pay in cash when your order arrives.</span>
              </span>
            </label>
          </section>
        </div>

        <aside className="h-fit rounded-card bg-white p-6 ring-1 ring-forest/5 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold text-forest">Order summary</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3">
                <span className="text-charcoal/80">{i.quantity} x {i.name}</span>
                <span className="shrink-0 font-semibold">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-3 border-t border-forest/10 pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-charcoal/70">Subtotal</dt><dd className="font-semibold">{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-charcoal/70">Delivery</dt><dd className="font-semibold">{SITE.deliveryFee ? formatPrice(SITE.deliveryFee) : 'Free'}</dd></div>
            <div className="flex justify-between border-t border-forest/10 pt-4 text-base"><dt className="font-bold">Total</dt><dd className="font-bold text-forest">{formatPrice(total)}</dd></div>
          </dl>
          {formError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{formError}</p>}
          <Button type="submit" variant="accent" size="lg" loading={submitting} className="mt-6 w-full">Place order</Button>
          <Link to="/cart" className="mt-3 block text-center text-sm font-semibold text-forest hover:underline">Back to cart</Link>
        </aside>
      </form>
    </div>
  )
}
