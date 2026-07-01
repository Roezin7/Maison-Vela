import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { priceFor, isSpecialEdition, normalizeSize } from '../data/products'
import { track } from '../lib/analytics'

const CartContext = createContext(null)
const STORAGE_KEY = 'mv-cart'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return parsed
        .map((item) => {
          const size = normalizeSize(item.size)
          return {
            ...item,
            key: `${item.productId}-${size}`,
            size,
          }
        })
        .filter((item) => item.size === 2 || item.size === 3)
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* ignore quota errors */
    }
  }, [items])

  // A cart line is uniquely identified by product + capacity.
  const addItem = useCallback((product, size) => {
    const normalizedSize = normalizeSize(size)
    const key = `${product.id}-${normalizedSize}`
    const unitPrice = priceFor(product, normalizedSize)
    setItems((prev) => {
      const existing = prev.find((it) => it.key === key)
      if (existing) {
        return prev.map((it) => (it.key === key ? { ...it, qty: it.qty + 1 } : it))
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          size: normalizedSize,
          leather: product.leather,
          special: isSpecialEdition(product),
          unitPrice,
          qty: 1,
        },
      ]
    })
    setOpen(true)
    track('add_to_cart', {
      productId: product.id,
      size: normalizedSize,
      special: isSpecialEdition(product),
      price: unitPrice,
    })
  }, [])

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((it) => it.key !== key))
  }, [])

  const setQty = useCallback((key, qty) => {
    setItems((prev) =>
      prev
        .map((it) => (it.key === key ? { ...it, qty: Math.max(0, qty) } : it))
        .filter((it) => it.qty > 0),
    )
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const count = useMemo(() => items.reduce((n, it) => n + it.qty, 0), [items])
  const total = useMemo(
    () => items.reduce((sum, it) => sum + it.unitPrice * it.qty, 0),
    [items],
  )

  const value = {
    items,
    open,
    setOpen,
    addItem,
    removeItem,
    setQty,
    clear,
    count,
    total,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
