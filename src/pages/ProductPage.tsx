import { Link, useNavigate, useParams } from 'react-router-dom'
import { formatPrice, products } from '../data/products'
import { useCart } from '../context/CartContext'

function ProductPage() {
  const { productId } = useParams()
  const product = products.find((item) => item.id === productId)
  const { addToCart } = useCart()
  const navigate = useNavigate()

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
        <img className="product-detail-image" src={product.image} alt={product.title} />
        <div className="product-detail-info">
          <p className="eyebrow">Joyería</p>
          <h1>{product.title}</h1>
          <p className="product-detail-price">{formatPrice(product.price)}</p>
          <p className="product-description">{product.description}</p>
          <button
            className="product-add-to-cart"
            type="button"
            onClick={() => {
              addToCart(product.id)
              navigate('/cart')
            }}
          >
            Añadir al carrito
          </button>
        </div>
      </article>
    </section>
  )
}

export default ProductPage