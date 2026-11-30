import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, SearchX, AlertCircle, X } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import ProductGrid, { ProductGridSkeleton } from '../components/products/ProductGrid'
import StateMessage from '../components/ui/StateMessage'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import { formatPrice } from '../lib/format'

const SORTS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest' },
]

export default function Shop() {
  const { products, categories, loading, error, reload } = useCatalog()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || 'popular'
  const min = params.get('min') || ''
  const max = params.get('max') || ''
  const deals = params.get('deals') === '1'

  // The price boxes are typed into freely and applied with the Apply button.
  const [minInput, setMinInput] = useState(min)
  const [maxInput, setMaxInput] = useState(max)

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value == null || value === false) next.delete(key)
      else next.set(key, value === true ? '1' : value)
    })
    setParams(next, { replace: true })
  }

  const clearAll = () => {
    setParams({}, { replace: true })
    setMinInput('')
    setMaxInput('')
  }

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const lo = min !== '' ? Number(min) : null
    const hi = max !== '' ? Number(max) : null
    const list = products.filter((p) => {
      if (category && p.category !== category) return false
      if (deals && !(p.compareAtPrice && p.compareAtPrice > p.price)) return false
      if (lo !== null && p.price < lo) return false
      if (hi !== null && p.price > hi) return false
      if (term && !`${p.name} ${p.description}`.toLowerCase().includes(term)) return false
      return true
    })
    const sorters = {
      popular: (a, b) => b.sold - a.sold,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    }
    return [...list].sort(sorters[sort] || sorters.popular)
  }, [products, q, category, sort, min, max, deals])

  const hasFilters = q || category || min || max || deals
  const activeCategory = categories.find((c) => c.slug === category)

  const applyPrice = (e) => {
    e.preventDefault()
    update({ min: minInput, max: maxInput })
    setFiltersOpen(false)
  }

  const filters = (
    <div className="space-y-8">
      <div>
        <h2 className="mb-3 font-semibold text-forest">Category</h2>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => update({ category: '' })}
              className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition ${!category ? 'bg-forest text-cream' : 'hover:bg-forest/10'}`}
            >
              All products
            </button>
          </li>
          {categories.map((c) => {
            const total = products.filter((p) => p.category === c.slug).length
            return (
              <li key={c.slug}>
                <button
                  onClick={() => update({ category: c.slug })}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${category === c.slug ? 'bg-forest text-cream' : 'hover:bg-forest/10'}`}
                >
                  {c.name}
                  <span className={`text-xs ${category === c.slug ? 'text-cream/80' : 'text-charcoal/50'}`}>{total}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <form onSubmit={applyPrice}>
        <h2 className="mb-3 font-semibold text-forest">Price</h2>
        <div className="flex items-center gap-2">
          <Field name="min-price" type="number" min="0" inputMode="numeric" placeholder="Min" aria-label="Minimum price" value={minInput} onChange={(e) => setMinInput(e.target.value)} />
          <span className="text-charcoal/50">-</span>
          <Field name="max-price" type="number" min="0" inputMode="numeric" placeholder="Max" aria-label="Maximum price" value={maxInput} onChange={(e) => setMaxInput(e.target.value)} />
        </div>
        <Button type="submit" variant="outline" size="sm" className="mt-3 w-full">Apply price</Button>
      </form>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
        <input type="checkbox" checked={deals} onChange={(e) => update({ deals: e.target.checked })} className="h-5 w-5 rounded accent-forest" />
        Special offers only
      </label>

      {hasFilters && (
        <button onClick={clearAll} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline underline-offset-4">
          <X className="h-4 w-4" /> Clear all filters
        </button>
      )}
    </div>
  )

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-forest sm:text-4xl">{activeCategory ? activeCategory.name : deals ? 'Special offers' : 'Shop'}</h1>
        <p className="mt-2 text-charcoal/70">Fresh food, delivered to your door.</p>
      </header>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
          <input
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Search products"
            aria-label="Search products"
            className="w-full rounded-full border border-forest/20 bg-white py-3 pl-11 pr-4 text-sm focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          />
        </div>
        <div className="flex gap-3">
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value === 'popular' ? '' : e.target.value })}
            aria-label="Sort products"
            className="flex-1 rounded-full border border-forest/20 bg-white px-5 py-3 text-sm font-medium focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 sm:flex-none"
          >
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <Button variant="outline" onClick={() => setFiltersOpen((o) => !o)} className="lg:hidden" aria-expanded={filtersOpen}>
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10">
        <aside className={`${filtersOpen ? 'block' : 'hidden'} h-fit rounded-card bg-white p-6 ring-1 ring-forest/5 lg:sticky lg:top-28 lg:block`}>
          {filters}
        </aside>

        <section aria-live="polite">
          {loading && <ProductGridSkeleton />}
          {!loading && error && (
            <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={reload} />
          )}
          {!loading && !error && products.length === 0 && (
            <StateMessage icon={SearchX} title="No products yet" text="Our shelves are being stocked. Please check back soon." />
          )}
          {!loading && !error && products.length > 0 && (
            <>
              <p className="mb-5 text-sm text-charcoal/70">
                {results.length} {results.length === 1 ? 'product' : 'products'}
                {min || max ? ` between ${min ? formatPrice(min) : 'any price'} and ${max ? formatPrice(max) : 'any price'}` : ''}
              </p>
              {results.length > 0 ? (
                <ProductGrid products={results} />
              ) : (
                <StateMessage icon={SearchX} title="No products match your filters" text="Try a different search or clear the filters." actionLabel="Clear filters" onAction={clearAll} />
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
