import Hero from '../components/home/Hero'
import CategoryGrid from '../components/home/CategoryGrid'
import ProductSection from '../components/home/ProductSection'
import Offers from '../components/home/Offers'
import Testimonials from '../components/home/Testimonials'
import Newsletter from '../components/home/Newsletter'
import { ProductGridSkeleton } from '../components/products/ProductGrid'
import StateMessage from '../components/ui/StateMessage'
import { useCatalog } from '../context/CatalogContext'
import { AlertCircle } from 'lucide-react'

export default function Home() {
  const { products, loading, error, reload } = useCatalog()
  const featured = products.filter((p) => p.featured).slice(0, 4)
  const bestSellers = [...products].filter((p) => p.sold > 0).sort((a, b) => b.sold - a.sold).slice(0, 4)

  return (
    <>
      <Hero />
      <CategoryGrid />
      {loading && (
        <section className="container-page py-12"><ProductGridSkeleton count={4} /></section>
      )}
      {error && (
        <section className="container-page py-12">
          <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={reload} />
        </section>
      )}
      {!loading && !error && (
        <>
          <ProductSection title="Featured products" subtitle="Hand-picked by our team this week." products={featured} tinted />
          <ProductSection title="Best sellers" subtitle="The favourites our customers keep coming back for." products={bestSellers} />
          <Offers products={products} />
        </>
      )}
      <Testimonials />
      <Newsletter />
    </>
  )
}
