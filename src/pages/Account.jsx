import { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { LogOut, PackageOpen, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { fetchMyOrders } from '../lib/api'
import { formatPrice, formatDate, statusInfo } from '../lib/format'
import Spinner from '../components/ui/Spinner'
import StateMessage from '../components/ui/StateMessage'
import Button from '../components/ui/Button'

export default function Account() {
  const { user, profile, isAdmin, loading, signOut } = useAuth()
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')

  const load = () => {
    setError('')
    setOrders(null)
    fetchMyOrders(user.id).then(setOrders).catch((e) => setError(e.message))
  }
  useEffect(() => { if (user) load() }, [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login?next=/account" replace />

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-forest">{profile?.full_name ? `Hello, ${profile.full_name.split(' ')[0]}` : 'My account'}</h1>
          <p className="mt-1 text-charcoal/70">{user.email}</p>
        </div>
        <div className="flex gap-3">
          {isAdmin && <Button to="/admin" variant="accent">Open dashboard</Button>}
          <Button variant="outline" onClick={signOut}><LogOut className="h-4 w-4" /> Sign out</Button>
        </div>
      </div>

      <h2 className="mb-4 text-xl font-bold text-forest">My orders</h2>
      {error && <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={load} />}
      {!error && orders === null && <Spinner label="Loading your orders..." className="py-12" />}
      {orders && orders.length === 0 && (
        <StateMessage icon={PackageOpen} title="No orders yet" text="When you place an order, it will appear here." actionLabel="Start shopping" to="/shop" />
      )}
      {orders && orders.length > 0 && (
        <ul className="space-y-4">
          {orders.map((o) => {
            const s = statusInfo(o.status)
            return (
              <li key={o.id} className="rounded-card bg-white p-5 ring-1 ring-forest/5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold">Order {o.reference}</p>
                    <p className="text-sm text-charcoal/60">{formatDate(o.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${s.style}`}>{s.label}</span>
                </div>
                <ul className="mt-4 space-y-1 text-sm text-charcoal/80">
                  {o.items.map((i) => <li key={i.id}>{i.quantity} x {i.name}</li>)}
                </ul>
                <p className="mt-4 border-t border-forest/10 pt-3 text-right font-bold text-forest">Total {formatPrice(o.total)}</p>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-8 text-sm text-charcoal/60"><Link to="/shop" className="font-semibold text-forest underline underline-offset-4">Continue shopping</Link></p>
    </div>
  )
}
