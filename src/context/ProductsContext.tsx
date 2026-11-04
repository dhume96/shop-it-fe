import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { isProduct, type Product } from '../data/products'

type ProductsContextValue = {
  products: Product[]
  loading: boolean
  error: string | null
  reload: () => void
}

const ProductsContext = createContext<ProductsContextValue | null>(null)
const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadId, setReloadId] = useState(0)

  const reload = useCallback(() => setReloadId((current) => current + 1), [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      setLoading(true)
      setError(null)

      try {
        if (!apiUrl) {
          throw new Error('VITE_API_URL is not configured.')
        }

        const response = await fetch(`${apiUrl}/products`, {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`The product service returned HTTP ${response.status}.`)
        }

        const result: unknown = await response.json()
        if (!Array.isArray(result) || !result.every(isProduct)) {
          throw new Error('The product service returned an invalid response.')
        }

        setProducts(result)
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load products.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadProducts()
    return () => controller.abort()
  }, [reloadId])

  return (
    <ProductsContext.Provider value={{ products, loading, error, reload }}>
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  const context = useContext(ProductsContext)
  if (!context) {
    throw new Error('useProducts must be used within a ProductsProvider')
  }
  return context
}
