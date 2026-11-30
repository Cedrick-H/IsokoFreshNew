import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronRight, ShoppingBasket, Check, AlertCircle, PackageX, Truck } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import ProductImage from '../components/ui/ProductImage'
import QuantitySelector from '../components/ui/QuantitySelector'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import StateMessage from '../components/ui/StateMessage'
import ProductGrid from '../components/products/ProductGrid'
import { formatPrice, discountPercent } from '../lib/format'

export default function ProductDetail() {
  const { slug } = useParams()
  const { products, categories, loading, error, reload } = useCatalog()
  const { addItem, items } = useCart()
  const toast = useToast()
  const [quantity, setQuantity] = useState(1)

  const product = products.find((p) => p.slug === slug)
  useEffect(() => setQuantity(1), [slug])

  if (loading) return <Spinner label="Loading product..." />
  if (error)
    return (
      <div className="container-page py-16">
        <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={reload} />
      </div>
    )
  if (!product)
    return (
      <div className="container-page py-16">
        <StateMessage icon={PackageX} title="Product not found" text="This product may have been removed." actionLabel="Back to the shop" to="/shop" />
      </div>
    )

  const category = categories.find((c) => c.slug === product.category)
  const off = discountPercent(product.price, product.compareAtPrice)
  const soldOut = product.stock <= 0
  const inCart = items.find((i) => i.id === product.id)?.quantity || 0
  const canAdd = Math.max(product.stock - inCart, 0)

  const related = [
    ...products.filter((p) => p.id !== product.id && p.category === product.category),
    ...products.filter((p) => p.id !== product.id && p.category !== product.category).sort((a, b) => b.sold - a.sold),
  ].slice(0, 4)

  const handleAdd = () => {
    const result = addItem(product, quantity)
    if (!result.ok) toast.error(`${product.name} is out of stock.`)
    else if (result.reason === 'capped') toast.error(`Only ${product.stock} available. Your cart has been set to the maximum.`)
    else toast.success(`${quantity} x ${product.name} added to your cart.`)
    setQuantity(1)
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-charcoal/60">
        <Link to="/" className="hover:text-forest">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link to="/shop" className="hover:text-forest">Shop</Link>
        {category && (
          <>
            <ChevronRight className="h-4 w-4" />
            <Link to={`/shop?category=${category.slug}`} className="hover:text-forest">{category.name}</Link>
          </>
        )}
        <ChevronRight className="h-4 w-4" />
        <span className="font-semibold text-charcoal">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative overflow-hidden rounded-[2rem] bg-white ring-1 ring-forest/5">
          <ProductImage src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
          {off > 0 && !soldOut && (
            <span className="absolute left-5 top-5 rounded-full bg-sun px-4 py-1.5 text-sm font-bold">-{off}%</span>
          )}
        </div>

        <div className="flex flex-col">
          {category && <p className="text-sm font-semibold text-sun-dark">{category.name}</p>}
          <h1 className="mt-1 text-3xl font-extrabold text-forest sm:text-4xl">{product.name}</h1>
          <p className="mt-1 text-charcoal/60">{product.unit}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-forest">{formatPrice(product.price)}</span>
            {off > 0 && <span className="text-lg text-charcoal/50 line-through">{formatPrice(product.compareAtPrice)}</span>}
          </div>

          <p className="mt-6 max-w-xl leading-relaxed text-charcoal/80">{product.description || 'Fresh and ready for delivery.'}</p>

          <div className="mt-6">
            {soldOut ? (
              <p className="inline-flex items-center gap-2 rounded-full bg-charcoal/10 px-4 py-2 text-sm font-semibold">
                <PackageX className="h-4 w-4" /> Out of stock
              </p>
            ) : (
              <p className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${product.stock <= 10 ? 'bg-sun/25' : 'bg-forest/10 text-forest'}`}>
                <Check className="h-4 w-4" />
                {product.stock <= 10 ? `Low stock: ${product.stock} available` : `In stock: ${product.stock} available`}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            {!soldOut && canAdd > 0 && <QuantitySelector value={quantity} onChange={(v) => setQuantity(Math.min(Math.max(v, 1), canAdd))} max={canAdd} />}
            <Button size="lg" variant="accent" onClick={handleAdd} disabled={soldOut || canAdd === 0}>
              <ShoppingBasket className="h-5 w-5" />
              {soldOut ? 'Out of stock' : canAdd === 0 ? 'Maximum in cart' : 'Add to cart'}
            </Button>
          </div>
          {inCart > 0 && (
            <p className="mt-3 text-sm text-charcoal/70">
              You have {inCart} in your cart. <Link to="/cart" className="font-semibold text-forest underline underline-offset-4">View cart</Link>
            </p>
          )}

          <p className="mt-8 flex items-center gap-2 text-sm text-charcoal/70">
            <Truck className="h-5 w-5 text-forest" /> Delivered to your door. Pay when it arrives.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 sm:mt-20">
          <h2 className="mb-8 text-2xl font-bold text-forest">You may also like</h2>
          <ProductGrid products={related} columns="lg:grid-cols-4" />
        </section>
      )}
    </div>
  )
}
