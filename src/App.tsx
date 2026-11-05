import { createBrowserRouter, Link, Navigate, NavLink, Outlet, RouterProvider, useNavigate } from 'react-router-dom'
import CatalogPage from './pages/CatalogPage'
import CartPage from './pages/CartPage'
import ProductPage from './pages/ProductPage'
import ProfilePage from './pages/ProfilePage'
import AuthPage from './pages/AuthPage'
import { CartProvider, useCart } from './context/CartContext'
import { ProductsProvider } from './context/ProductsContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import './App.css'

function ShopLayout() {
  const { items } = useCart()
  const { authenticated, signOut } = useAuth()
  const navigate = useNavigate()
  const cartCount = items.reduce((total, item) => total + item.quantity, 0)

  return (
    <div className="shop-app">
      <header className="site-header">
        <Link className="wordmark" to="/catalog">Tienda</Link>
        <nav aria-label="Main navigation">
          <NavLink to="/catalog">Catálogo</NavLink>
          {authenticated && <><NavLink to="/cart" aria-label={`Carrito, ${cartCount} productos`}>
            Carrito{cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </NavLink>
          <NavLink to="/profile">Mi perfil</NavLink></>}
          {!authenticated && <NavLink to="/login">Iniciar sesión</NavLink>}
          {authenticated && <button className="nav-logout" type="button" onClick={() => {
            if (!window.confirm('¿Estás seguro de que deseas cerrar sesión?')) return
            signOut()
            navigate('/login', { replace: true })
          }}>Cerrar sesión</button>}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}

function ProtectedPage() {
  const { authenticated, loading } = useAuth()
  if (loading) return <section className="page-content" role="status">Comprobando sesión...</section>
  return authenticated ? <Outlet /> : <Navigate to="/login" replace />
}

function SessionCartProvider({ children }: { children: React.ReactNode }) {
  const { authenticated } = useAuth()
  return <CartProvider key={authenticated ? 'authenticated' : 'guest'}>{children}</CartProvider>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <ShopLayout />,
    children: [
      { index: true, element: <Navigate to="/catalog" replace /> },
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'product/:productId', element: <ProductPage /> },
      { element: <ProtectedPage />, children: [
        { path: 'cart', element: <CartPage /> },
        { path: 'profile', element: <ProfilePage /> },
      ] },
      { path: 'login', element: <AuthPage key="login" /> },
      { path: 'register', element: <AuthPage key="register" registration /> },
      { path: '*', element: <Navigate to="/catalog" replace /> },
    ],
  },
])

function App() {
  return (
    <AuthProvider>
    <ProductsProvider>
      <SessionCartProvider>
        <RouterProvider router={router} />
      </SessionCartProvider>
    </ProductsProvider>
    </AuthProvider>
  )
}

export default App
