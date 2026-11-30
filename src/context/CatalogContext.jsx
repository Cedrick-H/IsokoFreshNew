import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, NOT_CONNECTED_MESSAGE } from '../lib/supabase'
import * as api from '../lib/api'

const CatalogContext = createContext(null)

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ products: [], categories: [], testimonials: [], loading: true, error: '' })

  const load = useCallback(async () => {
    if (!supabase) {
      setState({ products: [], categories: [], testimonials: [], loading: false, error: NOT_CONNECTED_MESSAGE })
      return
    }
    setState((s) => ({ ...s, loading: true, error: '' }))
    try {
      const categories = await api.fetchCategories()
      const [products, testimonials] = await Promise.all([
        api.fetchProducts(categories),
        api.fetchTestimonials().catch(() => []),
      ])
      // A category without its own photo borrows the photo of its first product.
      const withImages = categories.map((c) => ({
        ...c,
        image: c.image || products.find((p) => p.category === c.slug && p.image)?.image || '',
      }))
      setState({ products, categories: withImages, testimonials, loading: false, error: '' })
    } catch (e) {
      console.error(e)
      setState((s) => ({ ...s, loading: false, error: 'We could not load the products. Please check your connection and try again.' }))
    }
  }, [])

  useEffect(() => { load() }, [load])

  const value = useMemo(() => ({ ...state, reload: load }), [state, load])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider')
  return ctx
}
