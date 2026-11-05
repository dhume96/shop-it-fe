import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

type Profile = { firstName: string; lastName: string; email: string; phoneNumber?: string | null }

function isProfile(value: unknown): value is Profile {
  return typeof value === 'object' && value !== null &&
    'firstName' in value && typeof value.firstName === 'string' &&
    'lastName' in value && typeof value.lastName === 'string' &&
    'email' in value && typeof value.email === 'string' &&
    (!('phoneNumber' in value) || value.phoneNumber === null || typeof value.phoneNumber === 'string')
}

function ProfilePage() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function loadProfile() {
      try {
        const token = sessionStorage.getItem('shop-it-token')
        if (!apiUrl || !token) throw new Error('Session unavailable')
        const response = await fetch(`${apiUrl}/users`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Profile unavailable')
        const users: unknown = await response.json()
        if (!Array.isArray(users) || users.length !== 1 || !isProfile(users[0])) throw new Error('Invalid profile')
        if (!controller.signal.aborted) setProfile(users[0])
      } catch {
        if (!controller.signal.aborted) setError(true)
      }
    }
    void loadProfile()
    return () => controller.abort()
  }, [attempt])

  function handleSignOut() {
    if (!window.confirm('¿Estás seguro de que deseas cerrar sesión?')) return
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <section className="page-content">
      <p className="eyebrow">Tu cuenta</p>
      <h1>Mi perfil</h1>
      {profile ? (
        <dl className="profile-details">
          <div><dt>Nombre completo</dt><dd>{profile.firstName} {profile.lastName}</dd></div>
          <div><dt>Correo electrónico</dt><dd>{profile.email}</dd></div>
          <div><dt>Número de teléfono</dt><dd>{profile.phoneNumber || 'No registrado'}</dd></div>
        </dl>
      ) : error ? (
        <div role="alert">
          <p>No se pudieron cargar los datos de tu perfil.</p>
          <button className="text-link profile-retry" type="button" onClick={() => { setError(false); setAttempt((current) => current + 1) }}>Intentar de nuevo</button>
        </div>
      ) : <p role="status">Cargando perfil...</p>}
      <button className="product-add-to-cart" type="button" onClick={handleSignOut}>Cerrar sesión</button>
    </section>
  )
}

export default ProfilePage
