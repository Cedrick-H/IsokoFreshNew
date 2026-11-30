import { Link } from 'react-router-dom'
import { Trash2, ShoppingBag, ArrowLeft } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { SITE } from '../lib/config'
import { formatPrice } from '../lib/format'
import ProductImage from '../components/ui/ProductImage'
import QuantitySelector from '../components/ui/QuantitySelector'
import StateMessage from '../components/ui/StateMessage'
import Button from '../components/ui/Button'

export default function Cart() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart()
  const total = subtotal + SITE.deliveryFee

  if (items.length === 0)
    return (
      <div className="container-page py-16">
        <StateMessage icon={ShoppingBag} title="Your cart is empty" text="Looks like you have not added anything yet." actionLabel="Start shopping" to="/shop" />
      </div>
    )

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="mb-8 text-3xl font-bold text-forest sm:text-4xl">Your cart</h1>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 rounded-card bg-white p-4 ring-1 ring-forest/5 sm:gap-6 sm:p-5">
              <Link to={`/product/${item.slug}`} className="shrink-0">
                <ProductImage src={item.image} alt={item.name} className="h-24 w-24 rounded-2xl object-cover sm:h-28 sm:w-28" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/product/${item.slug}`} className="font-semibold hover:text-forest">{item.name}</Link>
                    <p className="text-sm text-charcoal/60">{item.unit}</p>
                    <p className="mt-1 text-sm text-charcoal/70">{formatPrice(item.price)} each</p>
                  </div>
                  <button onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`} className="rounded-full p-2 text-charcoal/50 transition hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <QuantitySelector size="sm" value={item.quantity} max={item.stock} onChange={(v) => updateQuantity(item.id, v)} />
                  <p className="font-bold text-forest">{formatPrice(item.price * item.quantity)}</p>
                </div>
                {item.quantity >= item.stock && <p className="mt-2 text-xs font-semibold text-sun-dark">Maximum available quantity</p>}
              </div>
            </li>
          ))}
          <li className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline">
              <ArrowLeft className="h-4 w-4" /> Continue shopping
            </Link>
            <button onClick={clearCart} className="text-sm font-semibold text-charcoal/60 underline underline-offset-4 hover:text-red-600">
              Empty cart
            </button>
          </li>
        </ul>

        <aside className="h-fit rounded-card bg-white p-6 ring-1 ring-forest/5 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold text-forest">Order summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-charcoal/70">Subtotal</dt><dd className="font-semibold">{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-charcoal/70">Delivery</dt><dd className="font-semibold">{SITE.deliveryFee ? formatPrice(SITE.deliveryFee) : 'Free'}</dd></div>
            <div className="flex justify-between border-t border-forest/10 pt-4 text-base"><dt className="font-bold">Total</dt><dd className="font-bold text-forest">{formatPrice(total)}</dd></div>
          </dl>
          <Button to="/checkout" variant="accent" size="lg" className="mt-6 w-full">Proceed to checkout</Button>
          <p className="mt-3 text-center text-xs text-charcoal/60">Pay with cash when your order arrives.</p>
        </aside>
      </div>
    </div>
  )
}
