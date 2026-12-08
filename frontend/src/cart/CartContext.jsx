import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { SHOP } from '../config/brand.js'

// The bag is kept in the browser (localStorage), like the course example
// (Osnove veb programiranja – sekcija 3). Stored items are small references
// { slug, colorKey, size, qty }; product data and prices are always looked up
// fresh from the catalogue (database), so a stale bag can never show an old price.

const STORAGE_KEY = 'brendini.cart'
const CartContext = createContext(null)

export const lineKey = (item) => `${item.slug}|${item.colorKey}|${item.size}`

function isValidItem(item) {
  return (
    item &&
    typeof item.slug === 'string' &&
    typeof item.colorKey === 'string' &&
    typeof item.size === 'string' &&
    Number.isInteger(item.qty) &&
    item.qty > 0
  )
}

function loadItems() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(data) ? data.filter(isValidItem) : []
  } catch {
    return []
  }
}

// Turns a stored item into a full cart line, or null if the product/colour/size no longer exists.
function resolveLine(item, getProduct) {
  const product = getProduct(item.slug)
  const color = product?.colors.find((c) => c.key === item.colorKey)
  const variant = color?.variants.find((v) => v.size === item.size)
  if (!variant) return null
  return {
    ...item,
    key: lineKey(item),
    product,
    color,
    variant,
    maxQty: variant.stock,
    unitPrice: product.price_rsd,
    lineTotal: product.price_rsd * item.qty,
  }
}

export function shippingFor(subtotal) {
  if (subtotal === 0 || subtotal >= SHOP.freeShippingFromRsd) return 0
  return SHOP.shippingRsd
}

export function CartProvider({ children }) {
  const { getProduct } = useCatalog()
  const [items, setItems] = useState(loadItems)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // storage unavailable — the bag still works for this visit
    }
  }, [items])

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setItems(loadItems())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Adds qty pieces; never more than the stock. Returns how many were actually added.
  const addItem = useCallback(
    ({ slug, colorKey, size, qty = 1 }) => {
      const line = resolveLine({ slug, colorKey, size, qty: 1 }, getProduct)
      if (!line) return 0
      const key = lineKey({ slug, colorKey, size })
      const current = items.find((i) => lineKey(i) === key)?.qty ?? 0
      const next = Math.min(line.maxQty, current + qty)
      if (next <= current) return 0
      setItems((prev) =>
        prev.some((i) => lineKey(i) === key)
          ? prev.map((i) => (lineKey(i) === key ? { ...i, qty: next } : i))
          : [...prev, { slug, colorKey, size, qty: next }],
      )
      return next - current
    },
    [items, getProduct],
  )

  const setQty = useCallback((key, qty) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        if (lineKey(i) !== key) return [i]
        const line = resolveLine(i, getProduct)
        const next = Math.min(line?.maxQty ?? 0, qty)
        return next > 0 ? [{ ...i, qty: next }] : []
      }),
    )
  }, [getProduct])

  const removeItem = useCallback((key) => setItems((prev) => prev.filter((i) => lineKey(i) !== key)), [])
  const clear = useCallback(() => setItems([]), [])
  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const value = useMemo(() => {
    const lines = items.map((i) => resolveLine(i, getProduct)).filter(Boolean)
    const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0)
    const shipping = shippingFor(subtotal)
    return {
      lines,
      count: lines.reduce((sum, l) => sum + l.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      qtyInCart: (slug, colorKey, size) =>
        items.find((i) => lineKey(i) === lineKey({ slug, colorKey, size }))?.qty ?? 0,
      addItem,
      setQty,
      removeItem,
      clear,
      drawerOpen,
      openDrawer,
      closeDrawer,
    }
  }, [items, getProduct, drawerOpen, addItem, setQty, removeItem, clear, openDrawer, closeDrawer])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
