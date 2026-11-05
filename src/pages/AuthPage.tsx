import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

function AuthPage({ registration = false }: { registration?: boolean }) {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const location = useLocation()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))
    const firstName = String(form.get('firstName') ?? '').trim()
    const lastName = String(form.get('lastName') ?? '').trim()
    if (registration && (!firstName || !lastName)) {
      setError('Ingresa tu nombre y apellido.')
      return
    }
    if (new TextEncoder().encode(password).length > 72) {
      setError('La contraseña no puede superar los 72 bytes.')
      return
    }
    setLoading(true)
    setError('')
    try {
      if (!apiUrl) throw new Error('No se pudo conectar con el servicio. Inténtalo más tarde.')
      const response = await fetch(`${apiUrl}${registration ? '/users' : '/auth/login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registration ? { firstName, lastName, email, password } : { email, password }),
      })
      if (!response.ok) {
        if (!registration && response.status === 401) throw new Error('El correo electrónico o la contraseña son incorrectos.')
        if (registration && response.status === 409) throw new Error('Ya existe una cuenta con ese correo electrónico.')
        throw new Error('No se pudo completar la solicitud. Revisa tus datos e inténtalo de nuevo.')
      }
      if (registration) {
        navigate('/login', { state: { registered: true } })
      } else {
        const result: unknown = await response.json()
        if (!result || typeof result !== 'object' || !('accessToken' in result) || typeof result.accessToken !== 'string') {
          throw new Error('No se pudo iniciar sesión. Inténtalo de nuevo.')
        }
        signIn(result.accessToken)
        navigate('/catalog')
      }
    } catch (submitError) {
      setError(submitError instanceof TypeError ? 'No se pudo conectar con el servicio. Inténtalo más tarde.' : submitError instanceof Error ? submitError.message : 'Ocurrió un error. Inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-content auth-page">
      <p className="eyebrow">Tu cuenta</p>
      <h1>{registration ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
      <p>{registration ? 'Crea tu cuenta para empezar a comprar.' : 'Bienvenido de nuevo. Ingresa a tu cuenta.'}</p>
      {!registration && location.state?.registered && <p role="status">Tu cuenta se creó correctamente. Inicia sesión para continuar.</p>}
      <form className="auth-form" onSubmit={handleSubmit}>
        {registration && <div className="auth-name-fields">
          <label>Nombre<input name="firstName" autoComplete="given-name" maxLength={100} required /></label>
          <label>Apellido<input name="lastName" autoComplete="family-name" maxLength={100} required /></label>
        </div>}
        <label>Correo electrónico<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>Contraseña<input name="password" type="password" autoComplete={registration ? 'new-password' : 'current-password'} minLength={registration ? 8 : undefined} maxLength={72} required /></label>
        {registration && <small>Debe tener al menos 8 caracteres.</small>}
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="product-add-to-cart" type="submit" disabled={loading}>{loading ? 'Un momento...' : registration ? 'Crear cuenta' : 'Iniciar sesión'}</button>
      </form>
      <p className="auth-switch">{registration ? '¿Ya tienes una cuenta? ' : '¿Aún no tienes una cuenta? '}<Link className="text-link" to={registration ? '/login' : '/register'}>{registration ? 'Inicia sesión' : 'Regístrate'}</Link></p>
    </section>
  )
}

export default AuthPage
