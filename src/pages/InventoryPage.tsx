import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useProducts } from '../context/ProductsContext'
import { formatPrice, type Product } from '../data/products'

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')
const storageKey = 'inventory-session'
type Session = { token: string; expiresAt: number; isAdmin: true }
type Form = { sku: string; title: string; price: string; description: string; imageUrl: string; size: string }
const emptyForm: Form = { sku: '', title: '', price: '', description: '', imageUrl: '', size: '' }

function readSession(): Session | null {
  try {
    const session = JSON.parse(sessionStorage.getItem(storageKey) || 'null') as Session | null
    return session && typeof session.token === 'string' && session.isAdmin === true && session.expiresAt > Date.now() ? session : null
  } catch { return null }
}

function InventoryPage() {
  const { products, loading, error, reload } = useProducts()
  const [session, setSession] = useState<Session | null>(readSession)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<Product | null | undefined>(undefined)
  const [form, setForm] = useState<Form>(emptyForm)
  const [toast, setToast] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    if (!session) return
    const timer = window.setTimeout(() => { sessionStorage.removeItem(storageKey); window.dispatchEvent(new Event('inventory-session-change')); setSession(null); setMessage('La sesión ha expirado. Inicia sesión de nuevo.') }, Math.max(0, session.expiresAt - Date.now()))
    return () => window.clearTimeout(timer)
  }, [session])
  useEffect(() => {
    if (editing !== undefined) dialog.current?.showModal()
    else if (dialog.current?.open) dialog.current.close()
  }, [editing])

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      if (!apiUrl) throw new Error('El servicio no está configurado.')
      const response = await fetch(`${apiUrl}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      if (!response.ok) throw new Error(response.status === 401 ? 'Correo o contraseña incorrectos.' : 'No se pudo iniciar sesión.')
      const result = await response.json() as { accessToken: string; expiresIn: number; user?: { isAdmin?: boolean } }
      if (typeof result.accessToken !== 'string' || typeof result.expiresIn !== 'number') throw new Error('Respuesta de inicio de sesión inválida.')
      if (result.user?.isAdmin !== true) throw new Error('No tienes permisos de administrador para acceder al inventario.')
      const next: Session = { token: result.accessToken, expiresAt: Date.now() + result.expiresIn * 1000, isAdmin: true }
      sessionStorage.setItem(storageKey, JSON.stringify(next)); window.dispatchEvent(new Event('inventory-session-change')); setSession(next); setPassword('')
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Ocurrió un error.') }
    finally { setBusy(false) }
  }

  async function request(path: string, method: string, body?: object) {
    if (!apiUrl || !session) throw new Error('La sesión no está disponible.')
    const response = await fetch(`${apiUrl}${path}`, { method, headers: { Authorization: `Bearer ${session.token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) })
    if (response.status === 401) { sessionStorage.removeItem(storageKey); window.dispatchEvent(new Event('inventory-session-change')); setSession(null); throw new Error('La sesión ha expirado. Inicia sesión de nuevo.') }
    if (!response.ok) throw new Error(response.status === 409 ? 'Ya existe un producto con este SKU.' : 'No se pudo completar la operación.')
  }

  function openForm(product: Product | null) {
    setForm(product ? { sku: product.sku, title: product.title, price: String(product.price), description: product.description, imageUrl: product.imageUrl, size: product.size || '' } : emptyForm)
    setMessage(''); setEditing(product)
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      const payload = { sku: form.sku.trim(), title: form.title.trim(), price: Number(form.price), description: form.description.trim(), imageUrl: form.imageUrl.trim(), ...(form.size.trim() ? { size: form.size.trim() } : {}) }
      await request(editing ? `/products/${editing.id}` : '/products', editing ? 'PATCH' : 'POST', payload)
      setEditing(undefined); setToast(editing ? 'Producto actualizado.' : 'Producto creado.'); reload()
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Ocurrió un error.') }
    finally { setBusy(false) }
  }
  async function remove(product: Product) {
    if (!window.confirm(`¿Eliminar "${product.title}"?`)) return
    setBusy(true); setMessage('')
    try { await request(`/products/${product.id}`, 'DELETE'); setToast('Producto eliminado.'); reload() }
    catch (err) { setMessage(err instanceof Error ? err.message : 'Ocurrió un error.') }
    finally { setBusy(false) }
  }

  if (!session) return <section className="inventory-login"><p className="eyebrow">Administración</p><h1>Iniciar sesión</h1><p>Ingresa para administrar el inventario.</p><form className="inventory-form" onSubmit={login}><label>Correo electrónico<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label><label>Contraseña<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>{message && <p role="alert" className="inventory-error">{message}</p>}<button className="product-add-to-cart" disabled={busy}>{busy ? 'Ingresando...' : 'Ingresar'}</button></form></section>

  return <section className="inventory-page"><div className="inventory-heading"><div><p className="eyebrow">Administración</p><h1>Inventario</h1><p>Administra los productos de tu catálogo.</p></div><div className="inventory-heading-actions"><button className="inventory-button inventory-delete inventory-sign-out" onClick={() => { sessionStorage.removeItem(storageKey); window.dispatchEvent(new Event('inventory-session-change')); setSession(null); setMessage('') }}>Cerrar sesión</button><button className="product-add-to-cart" onClick={() => openForm(null)}>+ Nuevo producto</button></div></div>
    {message && <p role="alert" className="inventory-error">{message}</p>}
    {loading && <p role="status">Cargando productos...</p>}{error && <div role="alert"><p>No se pudieron cargar los productos: {error}</p><button className="inventory-button" onClick={reload}>Intentar de nuevo</button></div>}
    {!loading && !error && (products.length ? <div className="inventory-list">{products.map((product) => <article className="inventory-item" key={product.id}><img src={product.imageUrl} alt="" /><div className="inventory-item-info"><h2>{product.title}</h2><p>SKU: {product.sku}{product.size ? ` · Talla: ${product.size}` : ''}</p><strong>{formatPrice(product.price)}</strong></div><div className="inventory-item-actions"><button className="inventory-button" disabled={busy} onClick={() => openForm(product)}>Editar<span className="sr-only"> {product.title}</span></button><button className="inventory-button inventory-delete" disabled={busy} onClick={() => void remove(product)}>Eliminar<span className="sr-only"> {product.title}</span></button></div></article>)}</div> : <p>No hay productos. Crea el primero para comenzar.</p>)}
    <dialog ref={dialog} className="inventory-dialog" onClose={() => { setEditing(undefined); setMessage('') }}><div className="inventory-dialog-header"><div><p className="eyebrow">Catálogo</p><h2>{editing ? 'Editar producto' : 'Nuevo producto'}</h2></div><button className="inventory-close" type="button" aria-label="Cerrar" onClick={() => setEditing(undefined)}>×</button></div><form className="inventory-form" onSubmit={save}><div className="inventory-form-row"><label>SKU<input required maxLength={100} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></label><label>Precio (₡)<input required type="number" min="0" max="2147483647" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label></div><label>Nombre<input required maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label><label>Descripción<textarea required maxLength={5000} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label><label>URL de imagen<input required type="url" maxLength={2048} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></label><label>Talla {editing?.size && <small>(no se puede eliminar una talla existente)</small>}<input maxLength={100} required={Boolean(editing?.size)} value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} /></label>{message && <p role="alert" className="inventory-error">{message}</p>}<div className="inventory-dialog-actions"><button className="inventory-button" type="button" onClick={() => setEditing(undefined)}>Cancelar</button><button className="product-add-to-cart" disabled={busy}>{busy ? 'Guardando...' : 'Guardar producto'}</button></div></form></dialog>
    {toast && <div className="inventory-toast" role="status">{toast}</div>}
  </section>
}
export default InventoryPage
