import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, AlertCircle, PackageOpen } from 'lucide-react'
import { fetchCategories, fetchAllProductsAdmin, deleteProduct, updateProductStock, removeProductImage } from '../../lib/api'
import { useCatalog } from '../../context/CatalogContext'
import { useToast } from '../../context/ToastContext'
import { formatPrice } from '../../lib/format'
import useAdminData from '../../components/admin/useAdminData'
import ProductForm from '../../components/admin/ProductForm'
import ProductImage from '../../components/ui/ProductImage'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import StateMessage from '../../components/ui/StateMessage'

function StockInput({ product, onSaved }) {
  const toast = useToast()
  const [value, setValue] = useState(String(product.stock))
  const [saving, setSaving] = useState(false)

  const save = async () => {
    const stock = Number(value)
    if (value === '' || !Number.isInteger(stock) || stock < 0) {
      toast.error('Stock must be a whole number, 0 or more.')
      setValue(String(product.stock))
      return
    }
    if (stock === product.stock) return
    setSaving(true)
    try {
      await updateProductStock(product.id, stock)
      toast.success(`Stock updated for ${product.name}.`)
      onSaved()
    } catch (e) {
      toast.error(e.message)
      setValue(String(product.stock))
    } finally {
      setSaving(false)
    }
  }

  return (
    <input
      type="number" min="0" step="1" value={value} disabled={saving}
      onChange={(e) => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      aria-label={`Stock for ${product.name}`}
      className={`w-24 rounded-lg border px-3 py-2 text-sm font-semibold focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 ${product.stock === 0 ? 'border-red-300 bg-red-50' : 'border-forest/20 bg-white'}`}
    />
  )
}

export default function AdminProducts() {
  const catalog = useCatalog()
  const toast = useToast()
  const { data, loading, error, reload } = useAdminData(async () => {
    const categories = await fetchCategories()
    const products = await fetchAllProductsAdmin(categories)
    return { categories, products }
  })
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null) // null = closed, {} = new product, product = edit
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  // After any change, refresh this list AND the public shop.
  const refresh = () => { reload(); catalog.reload() }

  if (loading && !data) return <Spinner />
  if (error) return <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={reload} />

  const { categories, products } = data
  const term = search.trim().toLowerCase()
  const list = products.filter((p) => !term || p.name.toLowerCase().includes(term))
  const categoryName = (p) => categories.find((c) => c.id === p.categoryId)?.name || 'No category'

  const confirmDelete = async () => {
    setBusy(true)
    try {
      await deleteProduct(deleting.id)
      if (deleting.image) removeProductImage(deleting.image)
      toast.success('Product deleted.')
      setDeleting(null)
      refresh()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" aria-label="Search products" className="w-full rounded-full border border-forest/20 bg-white py-2.5 pl-11 pr-4 text-sm focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20" />
        </div>
        <Button variant="accent" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Add product</Button>
      </div>

      {products.length === 0 ? (
        <StateMessage icon={PackageOpen} title="No products yet" text="Add your first product to start selling." actionLabel="Add product" onAction={() => setEditing({})} />
      ) : list.length === 0 ? (
        <p className="rounded-card bg-white p-8 text-center text-charcoal/60">No products match your search.</p>
      ) : (
        <div className="overflow-hidden rounded-card bg-white ring-1 ring-forest/5">
          <ul className="divide-y divide-forest/10">
            {list.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                <ProductImage src={p.image} alt={p.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="text-sm text-charcoal/60">{categoryName(p)}{p.unit ? ` - ${p.unit}` : ''}</p>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs font-bold">
                    {!p.active && <span className="rounded-full bg-charcoal/10 px-2.5 py-0.5">Hidden</span>}
                    {p.featured && <span className="rounded-full bg-sun/25 px-2.5 py-0.5">Featured</span>}
                  </div>
                </div>
                <div className="w-28 text-sm">
                  <p className="font-bold text-forest">{formatPrice(p.price)}</p>
                  {p.compareAtPrice && <p className="text-charcoal/50 line-through">{formatPrice(p.compareAtPrice)}</p>}
                </div>
                <label className="text-xs font-semibold text-charcoal/60">
                  Stock
                  <span className="mt-1 block"><StockInput key={`${p.id}-${p.stock}`} product={p} onSaved={refresh} /></span>
                </label>
                <div className="flex gap-1">
                  <button onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`} className="rounded-full p-2.5 text-forest hover:bg-forest/10"><Pencil className="h-5 w-5" /></button>
                  <button onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`} className="rounded-full p-2.5 text-red-600 hover:bg-red-50"><Trash2 className="h-5 w-5" /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {editing && (
        <ProductForm
          product={editing.id ? editing : null}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh() }}
        />
      )}

      {deleting && (
        <Modal title="Delete product?" onClose={() => setDeleting(null)}>
          <p className="text-charcoal/80">
            <strong>{deleting.name}</strong> will be removed from your shop. Past orders keep their records. This cannot be undone.
            If you only want to hide it, edit the product and untick "Visible in the shop".
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button loading={busy} onClick={confirmDelete} className="!bg-red-600 hover:!bg-red-700">Delete</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
