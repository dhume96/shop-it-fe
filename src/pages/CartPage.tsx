import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../data/products'

function CartPage() {
  const { items, loading, saving, error, reload, updateQuantity, removeFromCart } = useCart()
  const cartProducts = items.map(({ product, quantity }) => ({ ...product, quantity }))
  const total = cartProducts.reduce((sum, product) => sum + product.price * product.quantity, 0)

  if (loading) {
    return <section className="page-content cart-page" role="status">Cargando productos...</section>
  }

  if (error && items.length === 0) {
    return (
      <section className="page-content cart-page" role="alert">
        <p>{error}</p>
        <button className="product-add-to-cart" type="button" onClick={reload}>
          Intentar de nuevo
        </button>
      </section>
    )
  }

  if (cartProducts.length === 0) {
    return (
      <section className="page-content cart-page">
        <p className="eyebrow">Tu selección</p>
        <h1>Tu carrito</h1>
        <p>Tu carrito está vacío.</p>
        <Link className="product-add-to-cart cart-continue-link" to="/catalog">Explorar catálogo</Link>
      </section>
    )
  }

  return (
    <section className="page-content cart-page">
      <p className="eyebrow">Tu selección</p>
      <h1>Tu carrito</h1>
      {error && <p role="alert">{error}</p>}
      <div className="cart-layout">
        <div className="cart-items">
          {cartProducts.map((product) => (
            <article className="cart-item" key={product.id}>
              <img src={product.imageUrl} alt={product.title} />
              <div className="cart-item-info">
                <h2>{product.title}</h2>
                <p>{formatPrice(product.price)}</p>
                <div className="cart-item-actions">
                  <div className="quantity-control" aria-label={`Cantidad de ${product.title}`}>
                    <button
                      type="button"
                      aria-label="Reducir cantidad"
                      onClick={() => updateQuantity(product.id, product.quantity - 1)}
                      disabled={saving || product.quantity === 1}
                    >
                      −
                    </button>
                    <span>{product.quantity}</span>
                    <button
                      type="button"
                      aria-label="Aumentar cantidad"
                      disabled={saving || product.quantity >= 10000}
                      onClick={() => updateQuantity(product.id, product.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="cart-remove"
                    disabled={saving}
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
              <strong className="cart-item-total">{formatPrice(product.price * product.quantity)}</strong>
            </article>
          ))}
        </div>
        <aside className="cart-summary">
          <h2>Resumen del pedido</h2>
          <p><span>Total</span><strong>{formatPrice(total)}</strong></p>
          <Link className="product-add-to-cart cart-continue-link" to="/catalog">Seguir comprando</Link>
        </aside>
      </div>
    </section>
  )
}

export default CartPage