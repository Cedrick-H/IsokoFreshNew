import { Link } from 'react-router-dom'
import { ShoppingBasket } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import ProductImage from '../ui/ProductImage'
import { formatPrice, discountPercent } from '../../lib/format'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const toast = useToast()
  const off = discountPercent(product.price, product.compareAtPrice)
  const soldOut = product.stock <= 0
  const lowStock = !soldOut && product.stock <= 10

  const handleAdd = () => {
    const result = addItem(product, 1)
    if (!result.ok) toast.error(`${product.name} is out of stock.`)
    else if (result.reason === 'capped')
      toast.error(`Only ${product.stock} of ${product.name} available.`)
    else toast.success(`${product.name} added to your cart.`)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-forest/5 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-cream-dark">
        <ProductImage
          src={product.image}
          alt={product.name}
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${soldOut ? 'opacity-60 grayscale' : ''}`}
        />
        {off > 0 && !soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-sun px-3 py-1 text-xs font-bold text-charcoal">
            -{off}%
          </span>
        )}
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-charcoal px-3 py-1 text-xs font-bold text-white">
            Out of stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-semibold leading-snug text-charcoal transition-colors hover:text-forest">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-sm text-charcoal/60">{product.unit}</p>
        {lowStock && <p className="mt-1 text-xs font-semibold text-sun-dark">Only {product.stock} left</p>}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-lg font-bold text-forest">{formatPrice(product.price)}</p>
            {off > 0 && (
              <p className="text-xs text-charcoal/50 line-through">{formatPrice(product.compareAtPrice)}</p>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={soldOut}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-forest text-cream transition hover:bg-sun hover:text-charcoal active:scale-95 disabled:cursor-not-allowed disabled:bg-charcoal/20 disabled:text-charcoal/40"
          >
            <ShoppingBasket className="h-5 w-5" />
          </button>
        </div>
      </div>
    </article>
  )
}
