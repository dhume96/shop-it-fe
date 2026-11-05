import { createBrowserRouter, Link, Navigate, NavLink, Outlet, RouterProvider } from 'react-router-dom'
import CatalogPage from './pages/CatalogPage'
import ProductPage from './pages/ProductPage'
import { ProductsProvider } from './context/ProductsContext'
import './App.css'

function ShopLayout() {
  return (
    <div className="shop-app">
      <header className="site-header">
        <Link className="wordmark" to="/catalog">Tienda</Link>
        <nav aria-label="Main navigation">
          <NavLink to="/catalog">Catálogo</NavLink>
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
