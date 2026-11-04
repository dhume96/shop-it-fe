import { createBrowserRouter, Link, Navigate, NavLink, Outlet, RouterProvider } from 'react-router-dom'
import CatalogPage from './pages/CatalogPage'
import CartPage from './pages/CartPage'
import ProductPage from './pages/ProductPage'
import ProfilePage from './pages/ProfilePage'
import { CartProvider, useCart } from './context/CartContext'
import { ProductsProvider } from './context/ProductsContext'
import './App.css'

function ShopLayout() {
  const { items } = useCart()
  const cartCount = items.reduce((total, item) => total + item.quantity, 0)

  return (
    <div className="shop-app">
      <header className="site-header">
        <Link className="wordmark" to="/catalog">Tienda</Link>
        <nav aria-label="Main navigation">
          <NavLink to="/catalog">Catálogo</NavLink>
          <NavLink to="/cart" aria-label={`Carrito, ${cartCount} productos`}>
            Carrito{cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </NavLink>
          <NavLink to="/profile">Mi perfil</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <ShopLayout />,
    children: [
      { index: true, element: <Navigate to="/catalog" replace /> },
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'product/:productId', element: <ProductPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <Navigate to="/catalog" replace /> },
    ],
  },
])

function App() {
  return (
    <ProductsProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </ProductsProvider>
  )
}

export default App
