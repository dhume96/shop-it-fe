import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useProducts } from '../context/ProductsContext'
import { formatPrice } from '../data/products'

function ProductPage() {
  const { productId } = useParams()
  const { products, loading, error, reload } = useProducts()
  const product = products.find((item) => item.id === productId)
  const { addToCart, loading: cartLoading, saving, error: cartError, reload: reloadCart } = useCart()
  const { authenticated } = useAuth()
  const navigate = useNavigate()

  if (loading) {
    return <section className="page-content" role="status">Cargando producto...</section>
  }

  if (error) {
    return (
      <section className="page-content" role="alert">
        <h1>No se pudo cargar el producto</h1>
        <p>{error}</p>
        <button className="product-add-to-cart" type="button" onClick={reload}>
          Intentar de nuevo
        </button>
      </section>
    )
  }

  if (!product) {
    return (
      <section className="page-content product-not-found">
        <h1>Producto no encontrado</h1>
        <Link className="text-link" to="/catalog">Volver al catálogo</Link>
      </section>
    )
  }

  return (
    <section className="page-content product-page">
      <Link className="text-link product-back" to="/catalog">Volver al catálogo</Link>
      <article className="product-detail">
        <img className="product-detail-image" src={product.imageUrl} alt={product.title} />
        <div className="product-detail-info">
          <p className="eyebrow">Joyería</p>
          <h1>{product.title}</h1>
          <p className="product-detail-price">{formatPrice(product.price)}</p>
          {product.size && <p className="product-size">Talla: {product.size}</p>}
          <p className="product-description">{product.description}</p>
          {authenticated ? <button
            className="product-add-to-cart"
            type="button"
            disabled={cartLoading || saving}
            onClick={async () => {
              if (await addToCart(product.id)) navigate('/cart')
            }}
          >
            Añadir al carrito
          </button> : <Link className="product-add-to-cart" to="/login">Iniciar sesión</Link>}
          {authenticated && cartError && <div role="alert"><p>{cartError}</p><button className="text-link profile-retry" type="button" onClick={reloadCart}>Intentar de nuevo</button></div>}
        </div>
      </article>
    </section>
  )
}

export default ProductPage