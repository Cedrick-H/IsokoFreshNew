import { Link } from 'react-router-dom'
import SectionHeading from '../ui/SectionHeading'
import { useCatalog } from '../../context/CatalogContext'
import ProductImage from '../ui/ProductImage'

export default function CategoryGrid() {
  const { categories, products } = useCatalog()
  if (!categories.length) return null
  return (
    <section id="categories" className="container-page scroll-mt-24 py-12 sm:py-16">
      <SectionHeading title="Shop by category" subtitle="Everything you need for the week, sorted the way you shop." />
      <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
        {categories.map((c, i) => {
          const total = products.filter((p) => p.category === c.slug).length
          return (
            <Link
              key={c.slug}
              to={`/shop?category=${c.slug}`}
              className={`group relative block aspect-[4/5] overflow-hidden rounded-card ${i === 0 ? 'col-span-2 aspect-[2/1] md:col-span-1 md:aspect-[4/5]' : ''}`}
            >
              <ProductImage src={c.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-forest-dark/85 via-forest-dark/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                <span className="block text-lg font-bold">{c.name}</span>
                <span className="text-sm text-white/80">{total} {total === 1 ? 'product' : 'products'}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
