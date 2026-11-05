import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductsContext'
import { formatPrice } from '../data/products'

function CatalogPage() {
  const { products, loading, error, reload } = useProducts()

  return (
    <section className="page-content catalog-page">
      <p className="eyebrow">Encuentra tu estilo</p>
      <h1>Catálogo</h1>
      <p className="catalog-intro">Descubre accesorios especiales para acompañarte cada día.</p>
      {loading && <p role="status">Cargando productos...</p>}
      {error && (
        <div role="alert">
          <p>No se pudo cargar el catálogo: {error}</p>
          <button className="product-add-to-cart" type="button" onClick={reload}>
            Intentar de nuevo
          </button>
        </div>
      )}
      {!loading && !error && products.length === 0 && <p>No hay productos disponibles.</p>}
      <div className="product-grid">
        {!loading && !error && products.map((product) => (
          <Link className="product-card" key={product.id} to={`/product/${product.id}`}>
            <img src={product.imageUrl} alt={product.title} loading="lazy" />
            <div className="product-card-details">
              <h2>{product.title}</h2>
              {product.size && <p className="product-card-size">Talla: {product.size}</p>}
              <p className="product-card-price">{formatPrice(product.price)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default CatalogPage