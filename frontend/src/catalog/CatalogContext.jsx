import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiFetch } from '../api/client.js'

// The whole catalogue (categories, colours, products with colours/photos/sizes/stock)
// is loaded once from the database through GET /api/catalog. A change in the database
// shows on the site after a page reload; after an order the catalogue is reloaded so the
// new stock is visible right away.

const CatalogContext = createContext(null)

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', data: null })

  const load = useCallback(async () => {
    try {
      const data = await apiFetch('/catalog')
      setState({ status: 'ready', data })
    } catch (error) {
      console.error('Catalogue could not be loaded:', error)
      // keep the old data (if any) — only the first load shows an error page
      setState((prev) => (prev.data ? prev : { status: 'error', data: null }))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const reload = useCallback(() => {
    setState((prev) => (prev.data ? prev : { status: 'loading', data: null }))
    return load()
  }, [load])

  const value = useMemo(() => {
    const categories = state.data?.categories ?? []
    const products = state.data?.products ?? []
    const colorList = state.data?.colors ?? []
    const colors = Object.fromEntries(colorList.map((c) => [c.key, c]))

    const getCategory = (slug) => categories.find((c) => c.slug === slug)
    const getProduct = (slug) => products.find((p) => p.slug === slug)
    const used = new Set(products.flatMap((p) => p.colors.map((c) => c.key)))

    return {
      status: state.status,
      reload,
      categories,
      products,
      colors, // { navy: { key, name_sr, name_en, hex }, ... }
      getCategory,
      getProduct,
      garmentFor: (product) => getCategory(product.categorySlug)?.garment ?? 'tshirt',
      productImage: (slug, colorKey) =>
        getProduct(slug)?.colors.find((c) => c.key === colorKey)?.images[0] ?? null,
      // colours that at least one product comes in, in palette order
      usedColorKeys: colorList.map((c) => c.key).filter((key) => used.has(key)),
    }
  }, [state, reload])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider')
  return ctx
}
