import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import { useCatalog } from '../../context/CatalogContext'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])
  return null
}

// Keeps cart prices and stock in line with the latest product list.
function CartSync() {
  const { products, loading, error } = useCatalog()
  const { items, syncWithCatalog } = useCart()
  const toast = useToast()

  useEffect(() => {
    if (loading || error || products.length === 0) return
    const gone = items.filter((i) => {
      const p = products.find((x) => x.id === i.id)
      return !p || p.stock <= 0
    })
    if (gone.length) toast.error(`No longer available and removed from your cart: ${gone.map((g) => g.name).join(', ')}.`)
    syncWithCatalog(products)
    // Only re-run when the product list changes, not on every cart change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, loading, error])

  return null
}

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <CartSync />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
