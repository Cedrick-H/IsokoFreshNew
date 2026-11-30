import { useState } from 'react'
import { Pencil, Trash2, Check, X, AlertCircle } from 'lucide-react'
import { fetchCategories, fetchAllProductsAdmin, createCategory, updateCategory, deleteCategory } from '../../lib/api'
import { useCatalog } from '../../context/CatalogContext'
import { useToast } from '../../context/ToastContext'
import { slugify } from '../../lib/format'
import useAdminData from '../../components/admin/useAdminData'
import Field from '../../components/ui/Field'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'
import StateMessage from '../../components/ui/StateMessage'

export default function AdminCategories() {
  const catalog = useCatalog()
  const toast = useToast()
  const { data, loading, error, reload } = useAdminData(async () => {
    const categories = await fetchCategories()
    const products = await fetchAllProductsAdmin(categories)
    return { categories, products }
  })
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [description, setDescription] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const refresh = () => { reload(); catalog.reload() }

  if (loading && !data) return <Spinner />
  if (error) return <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={reload} />
  const { categories, products } = data
  const count = (c) => products.filter((p) => p.categoryId === c.id).length

  const add = async (e) => {
    e.preventDefault()
    const clean = name.trim()
    if (!clean) { setNameError('Please enter a category name.'); return }
    setNameError('')
    setAdding(true)
    try {
      await createCategory({ name: clean, slug: slugify(clean) || `category-${Date.now()}`, description: description.trim(), sortOrder: categories.length + 1 })
      setName('')
      setDescription('')
      toast.success('Category added.')
      refresh()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setAdding(false)
    }
  }

  const saveEdit = async (c) => {
    const clean = editName.trim()
    if (!clean) { toast.error('The name cannot be empty.'); return }
    try {
      await updateCategory(c.id, { name: clean, description: editDescription.trim() })
      toast.success('Category updated.')
      setEditingId(null)
      refresh()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const confirmDelete = async () => {
    setBusy(true)
    try {
      await deleteCategory(deleting.id)
      toast.success('Category deleted.')
      setDeleting(null)
      refresh()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <ul className="divide-y divide-forest/10 rounded-card bg-white ring-1 ring-forest/5">
        {categories.length === 0 && <li className="p-8 text-center text-charcoal/60">No categories yet. Add your first one.</li>}
        {categories.map((c) => (
          <li key={c.id} className="flex items-center gap-3 p-4 sm:p-5">
            {editingId === c.id ? (
              <>
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    autoFocus value={editName} onChange={(e) => setEditName(e.target.value)} aria-label="Category name"
                    onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(c); if (e.key === 'Escape') setEditingId(null) }}
                    className="w-full rounded-lg border border-forest/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest/20"
                  />
                  <input
                    value={editDescription} onChange={(e) => setEditDescription(e.target.value)} aria-label="Category description" placeholder="Description (optional)"
                    onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(c); if (e.key === 'Escape') setEditingId(null) }}
                    className="w-full rounded-lg border border-forest/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest/20"
                  />
                </div>
                <button onClick={() => saveEdit(c)} aria-label="Save" className="rounded-full p-2.5 text-forest hover:bg-forest/10"><Check className="h-5 w-5" /></button>
                <button onClick={() => setEditingId(null)} aria-label="Cancel" className="rounded-full p-2.5 text-charcoal/60 hover:bg-charcoal/10"><X className="h-5 w-5" /></button>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{c.name}</p>
                  {c.description && <p className="text-sm text-charcoal/70">{c.description}</p>}
                  <p className="text-sm text-charcoal/60">{count(c)} {count(c) === 1 ? 'product' : 'products'}</p>
                </div>
                <button onClick={() => { setEditingId(c.id); setEditName(c.name); setEditDescription(c.description) }} aria-label={`Edit ${c.name}`} className="rounded-full p-2.5 text-forest hover:bg-forest/10"><Pencil className="h-5 w-5" /></button>
                <button onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`} className="rounded-full p-2.5 text-red-600 hover:bg-red-50"><Trash2 className="h-5 w-5" /></button>
              </>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={add} noValidate className="h-fit rounded-card bg-white p-6 ring-1 ring-forest/5">
        <h2 className="mb-4 font-bold text-forest">Add a category</h2>
        <Field label="Name" name="category-name" value={name} onChange={(e) => { setName(e.target.value); setNameError('') }} error={nameError} />
        <Field className="mt-4" label="Description (optional)" name="category-description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <Button type="submit" loading={adding} className="mt-4 w-full">Add category</Button>
        <p className="mt-3 text-xs text-charcoal/60">To move a product to a category, edit the product and pick the category.</p>
      </form>

      {deleting && (
        <Modal title="Delete category?" onClose={() => setDeleting(null)}>
          <p className="text-charcoal/80">
            <strong>{deleting.name}</strong> will be deleted. Its {count(deleting)} product(s) will stay in the shop but will have no category.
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
