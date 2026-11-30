import Button from '../ui/Button'
import ProductCard from '../products/ProductCard'
import { discountPercent } from '../../lib/format'

export default function Offers({ products }) {
  const deals = products.filter((p) => discountPercent(p.price, p.compareAtPrice) > 0).slice(0, 3)
  if (!deals.length) return null
  const best = Math.max(...deals.map((p) => discountPercent(p.price, p.compareAtPrice)))

  return (
    <section className="container-page py-12 sm:py-16">
      <div className="grid gap-6 overflow-hidden rounded-[2rem] bg-forest p-6 sm:p-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] lg:gap-10">
        <div className="flex flex-col justify-center text-cream">
          <h2 className="text-3xl font-bold sm:text-4xl">Fresh deals this week</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-cream/80">
            Reduced prices on selected favourites, up to {best}% off while stocks last.
          </p>
          <div className="mt-6">
            <Button to="/shop?deals=1" variant="accent">See all offers</Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 xl:grid-cols-3">
          {deals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}
