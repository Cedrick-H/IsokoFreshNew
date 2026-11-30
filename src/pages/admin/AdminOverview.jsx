import { Link } from 'react-router-dom'
import { Wallet, ClipboardList, Clock, AlertTriangle, AlertCircle } from 'lucide-react'
import { fetchAllOrders, fetchAllProductsAdmin, fetchCategories } from '../../lib/api'
import { formatPrice, formatDate, statusInfo } from '../../lib/format'
import useAdminData from '../../components/admin/useAdminData'
import Spinner from '../../components/ui/Spinner'
import StateMessage from '../../components/ui/StateMessage'

const LOW_STOCK = 5

export default function AdminOverview() {
  const { data, loading, error, reload } = useAdminData(async () => {
    const categories = await fetchCategories()
    const [orders, products] = await Promise.all([fetchAllOrders(), fetchAllProductsAdmin(categories)])
    return { orders, products }
  })

  if (loading) return <Spinner />
  if (error) return <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={reload} />

  const { orders, products } = data
  const counted = orders.filter((o) => o.status !== 'cancelled')
  const revenue = counted.reduce((s, o) => s + o.total, 0)
  const delivered = orders.filter((o) => o.status === 'delivered').reduce((s, o) => s + o.total, 0)
  const pending = orders.filter((o) => o.status === 'pending').length
  const lowStock = products.filter((p) => p.active && p.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock)

  // Sales for each of the last 7 days (cancelled orders are not counted).
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - (6 - i))
    return d
  })
  const daily = days.map((d) => {
    const end = new Date(d)
    end.setDate(end.getDate() + 1)
    const total = counted.filter((o) => new Date(o.createdAt) >= d && new Date(o.createdAt) < end).reduce((s, o) => s + o.total, 0)
    return { label: d.toLocaleDateString('en-GB', { weekday: 'short' }), total }
  })
  const peak = Math.max(...daily.map((d) => d.total), 1)

  const stats = [
    { icon: Wallet, label: 'Total sales', value: formatPrice(revenue), note: 'Excluding cancelled orders' },
    { icon: Wallet, label: 'Delivered sales', value: formatPrice(delivered), note: 'Orders marked delivered' },
    { icon: ClipboardList, label: 'Orders', value: orders.length, note: 'All time' },
    { icon: Clock, label: 'Waiting for you', value: pending, note: 'Pending orders' },
  ]

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, note }) => (
          <div key={label} className="rounded-card bg-white p-6 ring-1 ring-forest/5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest/10 text-forest"><Icon className="h-5 w-5" /></span>
            <p className="mt-4 text-sm text-charcoal/60">{label}</p>
            <p className="mt-1 text-2xl font-bold text-forest">{value}</p>
            <p className="mt-1 text-xs text-charcoal/50">{note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-card bg-white p-6 ring-1 ring-forest/5">
          <h2 className="font-bold text-forest">Sales, last 7 days</h2>
          <div className="mt-6 flex h-48 items-end gap-3" role="img" aria-label="Bar chart of sales for the last 7 days">
            {daily.map((d) => (
              <div key={d.label + d.total} className="flex flex-1 flex-col items-center justify-end gap-2" title={formatPrice(d.total)}>
                <div className="w-full rounded-t-xl bg-sun" style={{ height: `${Math.max((d.total / peak) * 100, d.total ? 4 : 1)}%` }} />
                <span className="text-xs text-charcoal/60">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-card bg-white p-6 ring-1 ring-forest/5">
          <h2 className="flex items-center gap-2 font-bold text-forest"><AlertTriangle className="h-5 w-5 text-sun-dark" /> Low stock</h2>
          {lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-charcoal/60">All products are well stocked.</p>
          ) : (
            <ul className="mt-4 divide-y divide-forest/10 text-sm">
              {lowStock.slice(0, 6).map((p) => (
                <li key={p.id} className="flex justify-between py-2.5">
                  <span>{p.name}</span>
                  <span className={`font-bold ${p.stock === 0 ? 'text-red-600' : 'text-sun-dark'}`}>{p.stock === 0 ? 'Out of stock' : `${p.stock} left`}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/admin/products" className="mt-4 inline-block text-sm font-semibold text-forest underline underline-offset-4">Manage stock</Link>
        </section>
      </div>

      <section className="rounded-card bg-white p-6 ring-1 ring-forest/5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-forest">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm font-semibold text-forest underline underline-offset-4">View all</Link>
        </div>
        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-charcoal/60">No orders yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-forest/10 text-sm">
            {orders.slice(0, 5).map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span><span className="font-semibold">{o.reference}</span> <span className="text-charcoal/60">{o.name} - {formatDate(o.createdAt)}</span></span>
                <span className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusInfo(o.status).style}`}>{statusInfo(o.status).label}</span>
                  <span className="font-bold">{formatPrice(o.total)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
