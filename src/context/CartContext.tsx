import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { isProduct, type Product } from '../data/products'

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

type CartItem = { productId: string; quantity: number; product: Product }
type CartContextValue = {
  items: CartItem[]
  loading: boolean
  saving: boolean
  error: string | null
  reload: () => void
  addToCart: (productId: string) => Promise<boolean>
  updateQuantity: (productId: string, quantity: number) => Promise<boolean>
  removeFromCart: (productId: string) => Promise<boolean>
}

const CartContext = createContext<CartContextValue | null>(null)

function parseCart(value: unknown): CartItem[] {
  if (!value || typeof value !== 'object' || !('items' in value) || !Array.isArray(value.items)) throw new Error('Invalid cart')
  return value.items.map((item: unknown) => {
    if (!item || typeof item !== 'object' || !('productId' in item) || typeof item.productId !== 'string' ||
      !('quantity' in item) || typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity < 1 ||
      !('product' in item) || !isProduct(item.product) || item.product.id !== item.productId) throw new Error('Invalid cart item')
    return { productId: item.productId, quantity: item.quantity, product: item.product }
  })
}

async function requestCart(path: string, options: RequestInit = {}): Promise<CartItem[]> {
  const token = sessionStorage.getItem('shop-it-token')
  if (!apiUrl || !token) throw new Error('Cart unavailable')
  const response = await fetch(`${apiUrl}/cart${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
  })
  if (!response.ok) throw new Error('Cart request failed')
  return parseCart(await response.json())
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { authenticated } = useAuth()
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(authenticated)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const busy = useRef(false)
  const active = useRef(true)

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  useEffect(() => {
    if (!authenticated) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    requestCart('', { signal: controller.signal }).then((cartItems) => {
      if (!controller.signal.aborted) setItems(cartItems)
    }).catch(() => {
      if (!controller.signal.aborted) setError('No se pudo cargar el carrito. Inténtalo de nuevo.')
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [authenticated, attempt])

  const reload = useCallback(() => setAttempt((current) => current + 1), [])

  async function mutate(path: string, options: RequestInit): Promise<boolean> {
    if (!authenticated || busy.current || loading) return false
    busy.current = true
    setSaving(true)
    setError(null)
    try {
      const cartItems = await requestCart(path, options)
      if (active.current) setItems(cartItems)
      return true
    } catch {
      if (active.current) setError('No se pudo actualizar el carrito. Inténtalo de nuevo.')
      return false
    } finally {
      busy.current = false
      if (active.current) setSaving(false)
    }
  }

  return (
    <CartContext.Provider value={{
      items, loading, saving, error, reload,
      addToCart: (productId) => mutate('/items', { method: 'POST', body: JSON.stringify({ productId }) }),
      updateQuantity: (productId, quantity) => mutate(`/items/${encodeURIComponent(productId)}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
      removeFromCart: (productId) => mutate(`/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
    }}>{children}</CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within a CartProvider')
  return context
}
