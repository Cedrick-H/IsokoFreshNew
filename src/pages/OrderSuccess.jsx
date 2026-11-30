import { useSearchParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

export default function OrderSuccess() {
  const [params] = useSearchParams()
  const reference = (params.get('ref') || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 20)
  const { user } = useAuth()

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-forest text-cream">
        <CheckCircle2 className="h-10 w-10" />
      </span>
      <h1 className="mt-6 text-3xl font-bold text-forest sm:text-4xl">Thank you for your order!</h1>
      {reference && <p className="mt-3 text-lg font-semibold">Order reference: {reference}</p>}
      <p className="mt-3 max-w-md text-charcoal/70">
        We have received your order and will contact you shortly to confirm delivery. Please have your payment ready in cash when it arrives.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to="/shop" variant="accent">Continue shopping</Button>
        {user && <Button to="/account" variant="outline">View my orders</Button>}
      </div>
    </div>
  )
}
