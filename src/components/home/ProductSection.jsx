import SectionHeading from '../ui/SectionHeading'
import ProductCard from '../products/ProductCard'

export default function ProductSection({ title, subtitle, products, linkTo = '/shop', linkLabel = 'View all', tinted = false }) {
  if (!products.length) return null
  return (
    <section className={tinted ? 'bg-white/60 py-12 sm:py-16' : 'py-12 sm:py-16'}>
      <div className="container-page">
        <SectionHeading title={title} subtitle={subtitle} linkTo={linkTo} linkLabel={linkLabel} />
        <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}
