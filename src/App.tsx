import { useEffect, useState } from 'react'
import { createBrowserRouter, Link, Navigate, NavLink, Outlet, RouterProvider, useNavigate } from 'react-router-dom'
import CatalogPage from './pages/CatalogPage'
import ProductPage from './pages/ProductPage'
import InventoryPage from './pages/InventoryPage'
import { ProductsProvider } from './context/ProductsContext'
import './App.css'

function ShopLayout() {
  const [signedIn, setSignedIn] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    let expiryTimer: number | undefined
    function updateSession() {
      window.clearTimeout(expiryTimer)
      try {
        const session = JSON.parse(sessionStorage.getItem('inventory-session') || 'null') as { token?: unknown; expiresAt?: unknown; isAdmin?: unknown } | null
        const valid = typeof session?.token === 'string' && session.isAdmin === true && typeof session.expiresAt === 'number' && session.expiresAt > Date.now()
        setSignedIn(valid)
        if (valid && typeof session.expiresAt === 'number') expiryTimer = window.setTimeout(updateSession, session.expiresAt - Date.now())
      } catch {
        setSignedIn(false)
      }
    }
    updateSession()
    window.addEventListener('inventory-session-change', updateSession)
    window.addEventListener('storage', updateSession)
    return () => {
      window.clearTimeout(expiryTimer)
      window.removeEventListener('inventory-session-change', updateSession)
      window.removeEventListener('storage', updateSession)
    }
  }, [])

  return (
    <div className="shop-app">
      <header className="site-header">
        <Link className="wordmark" to="/catalog">Kiko's</Link>
        <nav aria-label="Main navigation">
          <NavLink to="/catalog">Catálogo</NavLink>
          {signedIn && <><NavLink to="/inventory">Inventario</NavLink><button type="button" onClick={() => { sessionStorage.removeItem('inventory-session'); window.dispatchEvent(new Event('inventory-session-change')); navigate('/catalog') }}>Cerrar sesión</button></>}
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
      { path: 'inventory', element: <InventoryPage /> },
      { path: 'product/:productId', element: <ProductPage /> },
      { path: '*', element: <Navigate to="/catalog" replace /> },
    ],
  },
])

function App() {
  return (
    <ProductsProvider>
      <RouterProvider router={router} />
    </ProductsProvider>
  )
}

export default App
