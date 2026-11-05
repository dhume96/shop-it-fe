export type Product = {
  id: string
  sku: string
  title: string
  price: number
  description: string
  imageUrl: string
  size?: string | null
}

const crcFormatter = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  maximumFractionDigits: 0,
})

export function formatPrice(price: number) {
  return crcFormatter.format(price)
}

export function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const product = value as Record<string, unknown>
  return (
    typeof product.id === 'string' &&
    typeof product.sku === 'string' &&
    typeof product.title === 'string' &&
    typeof product.price === 'number' &&
    Number.isFinite(product.price) &&
    typeof product.description === 'string' &&
    typeof product.imageUrl === 'string' &&
    (product.size === undefined || product.size === null || typeof product.size === 'string')
  )
}
