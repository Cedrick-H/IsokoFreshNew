import ProductCard from './ProductCard'

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="animate-pulse overflow-hidden rounded-card bg-white ring-1 ring-forest/5">
        <div className="aspect-[4/3] bg-cream-dark" />
        <div className="space-y-3 p-5">
          <div className="h-4 w-3/4 rounded bg-cream-dark" />
          <div className="h-3 w-1/3 rounded bg-cream-dark" />
          <div className="h-6 w-1/2 rounded bg-cream-dark" />
        </div>
      </div>
    ))}
  </div>
)

export default function ProductGrid({ products, columns = 'lg:grid-cols-3 xl:grid-cols-4' }) {
  return (
    <div className={`grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 ${columns}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
