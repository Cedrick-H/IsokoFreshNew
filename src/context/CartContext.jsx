import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'isoko-fresh-cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)

  // Save the cart in the browser every time it changes, so it survives a refresh.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* storage can be blocked (private mode); the cart still works until refresh */
    }
  }, [items])

  // Returns { ok, reason } so the caller can show the right message.
  const addItem = useCallback((product, quantity = 1) => {
    if (product.stock <= 0) return { ok: false, reason: 'out-of-stock' }
    let result = { ok: true }
    setItems((current) => {
      const existing = current.find((i) => i.id === product.id)
      const nextQty = (existing?.quantity || 0) + quantity
      const capped = Math.min(nextQty, product.stock)
      if (capped < nextQty) result = { ok: true, reason: 'capped' }
      const entry = {
        id: product.id,
        slug: product.slug,
        name: product.name,
        unit: product.unit,
        price: product.price,
        image: product.image,
        stock: product.stock,
        quantity: capped,
      }
      return existing
        ? current.map((i) => (i.id === product.id ? entry : i))
        : [...current, entry]
    })
    return result
  }, [])

  const updateQuantity = useCallback((id, quantity) => {
    setItems((current) =>
      current
        .map((i) => (i.id === id ? { ...i, quantity: Math.min(quantity, i.stock) } : i))
        .filter((i) => i.quantity > 0),
    )
  }, [])

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((i) => i.id !== id))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  // Refresh prices and stock from the latest product list; drop products that are gone.
  const syncWithCatalog = useCallback((products) => {
    setItems((current) => {
      const next = current
        .map((i) => {
          const p = products.find((x) => x.id === i.id)
          if (!p || p.stock <= 0) return null
          return { ...i, slug: p.slug, name: p.name, unit: p.unit, price: p.price, image: p.image, stock: p.stock, quantity: Math.min(i.quantity, p.stock) }
        })
        .filter(Boolean)
      return JSON.stringify(next) === JSON.stringify(current) ? current : next
    })
  }, [])

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncWithCatalog,
    }),
    [items, addItem, updateQuantity, removeItem, clearCart, syncWithCatalog],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
