import { SITE } from './config'

export const formatPrice = (amount) =>
  `${SITE.currency} ${Number(amount || 0).toLocaleString('en-US')}`

export const discountPercent = (price, compareAtPrice) =>
  compareAtPrice && compareAtPrice > price
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0

export const formatDate = (value) =>
  new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const slugify = (text) =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', style: 'bg-sun/25 text-charcoal' },
  { value: 'confirmed', label: 'Confirmed', style: 'bg-blue-100 text-blue-900' },
  { value: 'delivering', label: 'Out for delivery', style: 'bg-purple-100 text-purple-900' },
  { value: 'delivered', label: 'Delivered', style: 'bg-forest/15 text-forest' },
  { value: 'cancelled', label: 'Cancelled', style: 'bg-red-100 text-red-800' },
]
export const statusInfo = (value) => ORDER_STATUSES.find((s) => s.value === value) || ORDER_STATUSES[0]
