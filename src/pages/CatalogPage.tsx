import { Link } from 'react-router-dom'
import { formatPrice, products } from '../data/products'

function CatalogPage() {
  return (
    <section className="page-content catalog-page">
      <p className="eyebrow">Encuentra tu estilo</p>
      <h1>Catálogo</h1>
      <p className="catalog-intro">Descubre accesorios especiales para acompañarte cada día.</p>
      <div className="product-grid">
        {products.map((product) => (
          <Link className="product-card" key={product.id} to={`/product/${product.id}`}>
            <img src={product.image} alt={product.title} loading="lazy" />
            <div className="product-card-details">
              <h2>{product.title}</h2>
              <p>{formatPrice(product.price)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default CatalogPage