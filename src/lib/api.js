// Every conversation with the database lives in this one file.
import { supabase, NOT_CONNECTED_MESSAGE } from './supabase'

const db = () => {
  if (!supabase) throw new Error(NOT_CONNECTED_MESSAGE)
  return supabase
}

const check = (error, message) => {
  if (error) {
    console.error(error)
    throw new Error(message)
  }
}

// ---------- Mapping database rows to the shapes the website uses ----------
const mapCategory = (c) => ({ id: c.id, slug: c.slug, name: c.name, description: c.description || '', image: c.image_url || '', sortOrder: c.sort_order })

const mapProduct = (p, categories) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  description: p.description || '',
  unit: p.unit || '',
  price: Number(p.price),
  compareAtPrice: p.compare_at_price != null ? Number(p.compare_at_price) : null,
  stock: p.stock,
  sold: p.sold,
  featured: p.featured,
  active: p.active,
  categoryId: p.category_id,
  category: categories.find((c) => c.id === p.category_id)?.slug || '',
  image: p.image_url || '',
  createdAt: p.created_at,
})

const mapOrder = (o) => ({
  id: o.id,
  number: o.order_number,
  reference: o.reference || `IF-${String(o.order_number).padStart(6, '0')}`,
  userId: o.user_id,
  name: o.customer_name,
  phone: o.phone,
  email: o.email,
  address: o.address,
  instructions: o.instructions,
  paymentMethod: o.payment_method,
  subtotal: Number(o.subtotal),
  deliveryFee: Number(o.delivery_fee),
  total: Number(o.total),
  status: o.status,
  createdAt: o.created_at,
  items: (o.order_items || []).map((i) => ({
    id: i.id,
    name: i.product_name,
    unit: i.unit,
    price: Number(i.unit_price),
    quantity: i.quantity,
  })),
})

// ---------- Storefront ----------
export async function fetchCategories() {
  const { data, error } = await db().from('categories').select('*').order('sort_order').order('name')
  check(error, 'Could not load categories.')
  return data.map(mapCategory)
}

export async function fetchProducts(categories) {
  const { data, error } = await db()
    .from('products').select('*').eq('active', true).order('created_at', { ascending: false })
  check(error, 'Could not load products.')
  return data.map((p) => mapProduct(p, categories))
}

export async function fetchTestimonials() {
  const { data, error } = await db()
    .from('testimonials').select('*').eq('published', true).order('created_at', { ascending: false }).limit(6)
  check(error, 'Could not load testimonials.')
  return data
}

export async function subscribeToNewsletter(email) {
  const { error } = await db().from('newsletter_subscribers').insert({ email })
  if (error && error.code !== '23505') check(error, 'We could not save your subscription. Please try again.')
}

export async function sendContactMessage({ name, email, phone, message }) {
  const { error } = await db().from('contact_messages').insert({ name, email, phone: phone || null, message })
  check(error, 'We could not send your message. Please try again.')
}

export async function placeOrder(customer, items) {
  const { data, error } = await db().rpc('place_order', {
    p_customer: customer,
    p_items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
  })
  if (error) {
    console.error(error)
    // Messages we wrote ourselves in the database function are safe to show.
    throw new Error(error.code === 'P0001' ? error.message : 'We could not place your order. Please try again.')
  }
  const row = data?.[0]
  return { id: row.out_order_id, number: row.out_order_number, reference: row.out_reference, total: Number(row.out_total) }
}

export async function fetchMyOrders(userId) {
  const { data, error } = await db()
    .from('orders').select('*, order_items(*)').eq('user_id', userId).order('created_at', { ascending: false })
  check(error, 'Could not load your orders.')
  return data.map(mapOrder)
}

// ---------- Admin ----------
export async function fetchAllProductsAdmin(categories) {
  const { data, error } = await db().from('products').select('*').order('created_at', { ascending: false })
  check(error, 'Could not load products.')
  return data.map((p) => mapProduct(p, categories))
}

const toRow = (v) => ({
  name: v.name,
  slug: v.slug,
  description: v.description,
  unit: v.unit,
  price: v.price,
  compare_at_price: v.compareAtPrice,
  stock: v.stock,
  featured: v.featured,
  active: v.active,
  category_id: v.categoryId || null,
  image_url: v.image || null,
})

const productError = (error) => {
  console.error(error)
  throw new Error(error.code === '23505' ? 'A product with this name already exists. Please use a different name.' : 'Could not save the product.')
}

export async function createProduct(values) {
  const { error } = await db().from('products').insert(toRow(values))
  if (error) productError(error)
}

export async function updateProduct(id, values) {
  const { slug, ...rest } = toRow(values) // keep the existing web address stable
  const { error } = await db().from('products').update(rest).eq('id', id)
  if (error) productError(error)
}

export async function updateProductStock(id, stock) {
  const { error } = await db().from('products').update({ stock }).eq('id', id)
  check(error, 'Could not update the stock.')
}

export async function deleteProduct(id) {
  const { error } = await db().from('products').delete().eq('id', id)
  check(error, 'Could not delete the product.')
}

export async function uploadProductImage(file) {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await db().storage.from('product-images').upload(path, file, { contentType: file.type, cacheControl: '31536000' })
  check(error, 'Could not upload the image.')
  return db().storage.from('product-images').getPublicUrl(path).data.publicUrl
}

// Best effort: if cleaning up an old image fails, nothing important is lost.
export async function removeProductImage(url) {
  const marker = '/product-images/'
  const index = url?.indexOf(marker)
  if (!url || index < 0) return
  await db().storage.from('product-images').remove([url.slice(index + marker.length)])
}

export async function createCategory({ name, slug, description, sortOrder }) {
  const { error } = await db().from('categories').insert({ name, slug, description: description || '', sort_order: sortOrder })
  if (error) {
    console.error(error)
    throw new Error(error.code === '23505' ? 'A category with this name already exists.' : 'Could not add the category.')
  }
}

export async function updateCategory(id, { name, description }) {
  const { error } = await db().from('categories').update({ name, description: description || '' }).eq('id', id)
  check(error, 'Could not update the category.')
}

export async function deleteCategory(id) {
  const { error } = await db().from('categories').delete().eq('id', id)
  check(error, 'Could not delete the category.')
}

export async function fetchAllOrders() {
  const { data, error } = await db()
    .from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(500)
  check(error, 'Could not load orders.')
  return data.map(mapOrder)
}

export async function updateOrderStatus(orderId, status) {
  const { error } = await db().rpc('admin_update_order_status', { p_order_id: orderId, p_status: status })
  if (error) {
    console.error(error)
    throw new Error(error.code === 'P0001' ? error.message : 'Could not update the order.')
  }
}

export async function fetchMessages() {
  const { data, error } = await db().from('contact_messages').select('*').order('created_at', { ascending: false }).limit(200)
  check(error, 'Could not load messages.')
  return data
}

export async function deleteMessage(id) {
  const { error } = await db().from('contact_messages').delete().eq('id', id)
  check(error, 'Could not delete the message.')
}
