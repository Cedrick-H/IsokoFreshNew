import { useEffect, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import Modal from '../ui/Modal'
import Field from '../ui/Field'
import Button from '../ui/Button'
import { slugify } from '../../lib/format'
import { createProduct, updateProduct, uploadProductImage, removeProductImage } from '../../lib/api'
import { useToast } from '../../context/ToastContext'

const MAX_IMAGE_MB = 3
const empty = { name: '', categoryId: '', unit: '', price: '', compareAtPrice: '', stock: '0', description: '', featured: false, active: true }

export default function ProductForm({ product, categories, onClose, onSaved }) {
  const toast = useToast()
  const editing = Boolean(product)
  const [values, setValues] = useState(
    product
      ? {
          name: product.name, categoryId: product.categoryId || '', unit: product.unit,
          price: String(product.price), compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
          stock: String(product.stock), description: product.description, featured: product.featured, active: product.active,
        }
      : empty,
  )
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(product?.image || '')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => () => { if (file && preview) URL.revokeObjectURL(preview) }, [file, preview])

  const onChange = (e) => {
    const { name, value, type, checked } = e.target
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }))
    setErrors((er) => ({ ...er, [name]: undefined }))
  }

  const onFile = (e) => {
    const picked = e.target.files?.[0]
    if (!picked) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(picked.type)) {
      setErrors((er) => ({ ...er, image: 'Please choose a JPG, PNG or WebP image.' }))
      return
    }
    if (picked.size > MAX_IMAGE_MB * 1024 * 1024) {
      setErrors((er) => ({ ...er, image: `The image must be smaller than ${MAX_IMAGE_MB} MB.` }))
      return
    }
    setErrors((er) => ({ ...er, image: undefined }))
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = {}
    const price = Number(values.price)
    const compare = values.compareAtPrice === '' ? null : Number(values.compareAtPrice)
    const stock = Number(values.stock)
    if (!values.name.trim()) found.name = 'Please enter a product name.'
    if (values.price === '' || Number.isNaN(price) || price < 0) found.price = 'Enter a valid price.'
    if (compare !== null && (Number.isNaN(compare) || compare <= price)) found.compareAtPrice = 'The old price must be higher than the price.'
    if (values.stock === '' || !Number.isInteger(stock) || stock < 0) found.stock = 'Stock must be a whole number, 0 or more.'
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    let uploadedUrl = ''
    try {
      if (file) uploadedUrl = await uploadProductImage(file)
      const payload = {
        name: values.name.trim(),
        slug: slugify(values.name) || `product-${Date.now()}`,
        description: values.description.trim(),
        unit: values.unit.trim(),
        price, compareAtPrice: compare, stock,
        featured: values.featured, active: values.active,
        categoryId: values.categoryId,
        image: uploadedUrl || product?.image || '',
      }
      if (editing) await updateProduct(product.id, payload)
      else await createProduct(payload)
      if (uploadedUrl && product?.image) removeProductImage(product.image) // tidy up the replaced photo
      toast.success(editing ? 'Product updated.' : 'Product added.')
      onSaved()
    } catch (err) {
      if (uploadedUrl) removeProductImage(uploadedUrl) // do not leave an orphan upload behind
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={editing ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-semibold">Product photo</span>
          <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-forest/25 bg-white p-4 transition hover:border-forest">
            {preview ? (
              <img src={preview} alt="Preview" className="h-20 w-20 rounded-xl object-cover" />
            ) : (
              <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-cream-dark text-forest/40"><ImagePlus className="h-8 w-8" /></span>
            )}
            <span className="text-sm">
              <span className="block font-semibold text-forest">{preview ? 'Change photo' : 'Upload a photo'}</span>
              <span className="text-charcoal/60">JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB</span>
            </span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} className="sr-only" />
          </label>
          {errors.image && <p role="alert" className="mt-1.5 text-xs font-semibold text-red-700">{errors.image}</p>}
        </div>

        <Field className="sm:col-span-2" label="Product name" name="name" value={values.name} onChange={onChange} error={errors.name} />
        <Field label="Category" name="categoryId" as="select" value={values.categoryId} onChange={onChange}>
          <option value="">No category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Field>
        <Field label="Unit / size" name="unit" placeholder="e.g. 1 litre, 500 g" value={values.unit} onChange={onChange} />
        <Field label="Price" name="price" type="number" min="0" step="any" inputMode="decimal" value={values.price} onChange={onChange} error={errors.price} />
        <Field label="Old price (optional)" name="compareAtPrice" type="number" min="0" step="any" inputMode="decimal" hint="Fill this in to show a discount." value={values.compareAtPrice} onChange={onChange} error={errors.compareAtPrice} />
        <Field label="Quantity in stock" name="stock" type="number" min="0" step="1" inputMode="numeric" value={values.stock} onChange={onChange} error={errors.stock} />
        <div className="flex flex-col justify-end gap-3 pb-1 text-sm font-medium">
          <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" name="featured" checked={values.featured} onChange={onChange} className="h-5 w-5 rounded accent-forest" /> Show as featured on homepage</label>
          <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" name="active" checked={values.active} onChange={onChange} className="h-5 w-5 rounded accent-forest" /> Visible in the shop</label>
        </div>
        <Field className="sm:col-span-2" label="Description" name="description" as="textarea" rows={4} value={values.description} onChange={onChange} />

        <div className="flex justify-end gap-3 sm:col-span-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{editing ? 'Save changes' : 'Add product'}</Button>
        </div>
      </form>
    </Modal>
  )
}
