import { useState } from 'react'
import { ChevronDown, AlertCircle, ClipboardList } from 'lucide-react'
import { fetchAllOrders, updateOrderStatus } from '../../lib/api'
import { useCatalog } from '../../context/CatalogContext'
import { useToast } from '../../context/ToastContext'
import { formatPrice, formatDate, statusInfo, ORDER_STATUSES } from '../../lib/format'
import useAdminData from '../../components/admin/useAdminData'
import Spinner from '../../components/ui/Spinner'
import StateMessage from '../../components/ui/StateMessage'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'

export default function AdminOrders() {
  const toast = useToast()
  const catalog = useCatalog()
  const { data: orders, loading, error, reload } = useAdminData(fetchAllOrders)
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState(null)
  const [savingId, setSavingId] = useState(null)
  const [cancelling, setCancelling] = useState(null)

  if (loading && !orders) return <Spinner />
  if (error) return <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={reload} />

  const list = filter === 'all' ? orders : orders.filter((o) => o.status === filter)

  const change = async (order, status) => {
    setSavingId(order.id)
    try {
      await updateOrderStatus(order.id, status)
      toast.success(`Order ${order.reference} marked as ${statusInfo(status).label.toLowerCase()}.`)
      if (status === 'cancelled') catalog.reload() // stock was returned to the shelves
      setCancelling(null)
      await reload()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setSavingId(null)
    }
  }

  const onSelect = (order, status) => {
    if (status === order.status) return
    if (status === 'cancelled') setCancelling(order)
    else change(order, status)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
        {[{ value: 'all', label: 'All' }, ...ORDER_STATUSES].map((s) => (
          <button
            key={s.value}
            onClick={() => setFilter(s.value)}
            aria-pressed={filter === s.value}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filter === s.value ? 'bg-forest text-cream' : 'bg-white text-charcoal/70 ring-1 ring-forest/10 hover:text-forest'}`}
          >
            {s.label}
            <span className="ml-1.5 opacity-70">{s.value === 'all' ? orders.length : orders.filter((o) => o.status === s.value).length}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <StateMessage icon={ClipboardList} title="No orders here" text={filter === 'all' ? 'Orders will appear here when customers place them.' : 'No orders have this status.'} />
      ) : (
        <ul className="space-y-4">
          {list.map((o) => {
            const open = openId === o.id
            const s = statusInfo(o.status)
            return (
              <li key={o.id} className="overflow-hidden rounded-card bg-white ring-1 ring-forest/5">
                <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                  <button onClick={() => setOpenId(open ? null : o.id)} aria-expanded={open} className="flex min-w-0 flex-1 basis-56 items-center gap-3 text-left">
                    <ChevronDown className={`h-5 w-5 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
                    <span className="min-w-0">
                      <span className="block font-bold">{o.reference} - {o.name}</span>
                      <span className="block text-sm text-charcoal/60">{formatDate(o.createdAt)}</span>
                    </span>
                  </button>
                  <p className="font-bold text-forest">{formatPrice(o.total)}</p>
                  {o.status === 'cancelled' ? (
                    <span className={`rounded-full px-4 py-2 text-sm font-bold ${s.style}`}>{s.label}</span>
                  ) : (
                    <select
                      value={o.status}
                      disabled={savingId === o.id}
                      onChange={(e) => onSelect(o, e.target.value)}
                      aria-label={`Status of order ${o.reference}`}
                      className={`rounded-full border-0 px-4 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-forest/30 ${s.style}`}
                    >
                      {ORDER_STATUSES.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
                    </select>
                  )}
                </div>

                {open && (
                  <div className="grid gap-6 border-t border-forest/10 bg-cream/50 p-5 sm:grid-cols-2 sm:p-6">
                    <div className="space-y-1 text-sm">
                      <h3 className="mb-2 font-bold text-forest">Customer</h3>
                      <p>{o.name}</p>
                      <p><a href={`tel:${o.phone.replace(/\s/g, '')}`} className="text-forest underline underline-offset-4">{o.phone}</a></p>
                      <p><a href={`mailto:${o.email}`} className="text-forest underline underline-offset-4">{o.email}</a></p>
                      <p className="whitespace-pre-line pt-2"><span className="font-semibold">Address:</span> {o.address}</p>
                      {o.instructions && <p className="whitespace-pre-line"><span className="font-semibold">Instructions:</span> {o.instructions}</p>}
                      <p className="pt-2 text-charcoal/60">Payment: cash on delivery</p>
                    </div>
                    <div className="text-sm">
                      <h3 className="mb-2 font-bold text-forest">Items</h3>
                      <ul className="space-y-1.5">
                        {o.items.map((i) => (
                          <li key={i.id} className="flex justify-between gap-3">
                            <span>{i.quantity} x {i.name}{i.unit ? ` (${i.unit})` : ''}</span>
                            <span className="shrink-0 font-semibold">{formatPrice(i.price * i.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 flex justify-between border-t border-forest/10 pt-3 font-bold"><span>Total</span><span>{formatPrice(o.total)}</span></p>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {cancelling && (
        <Modal title="Cancel this order?" onClose={() => setCancelling(null)}>
          <p className="text-charcoal/80">
            Order <strong>{cancelling.reference}</strong> will be cancelled and its items returned to stock. A cancelled order cannot be changed again.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setCancelling(null)}>Keep order</Button>
            <Button loading={savingId === cancelling.id} onClick={() => change(cancelling, 'cancelled')} className="!bg-red-600 hover:!bg-red-700">Cancel order</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
