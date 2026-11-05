import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')
const tokenKey = 'shop-it-token'

type AuthContextValue = {
  authenticated: boolean
  sessionToken: string | null
  loading: boolean
  signIn: (token: string) => void
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function expiration(token: string): number | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const claims: unknown = JSON.parse(atob(payload))
    if (!claims || typeof claims !== 'object' || !('exp' in claims) || typeof claims.exp !== 'number') return null
    return claims.exp * 1000
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(tokenKey))
  const [verifiedToken, setVerifiedToken] = useState<string | null>(null)
  const [checking, setChecking] = useState(Boolean(token))

  function signOut() {
    sessionStorage.removeItem(tokenKey)
    setToken(null)
    setVerifiedToken(null)
    setChecking(false)
  }

  function signIn(newToken: string) {
    const expiresAt = expiration(newToken)
    if (!expiresAt || expiresAt <= Date.now()) throw new Error('La sesión recibida no es válida. Inténtalo de nuevo.')
    sessionStorage.setItem(tokenKey, newToken)
    setToken(newToken)
    setVerifiedToken(newToken)
    setChecking(false)
  }

  useEffect(() => {
    if (!token) return
    const expiresAt = expiration(token)
    if (!expiresAt || expiresAt <= Date.now()) {
      signOut()
      return
    }
    const timer = window.setTimeout(signOut, Math.min(expiresAt - Date.now(), 2147483647))
    if (verifiedToken === token) return () => window.clearTimeout(timer)

    const controller = new AbortController()
    async function verifySession() {
      try {
        if (!apiUrl) throw new Error('API unavailable')
        const response = await fetch(`${apiUrl}/users`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Session unavailable')
        if (!controller.signal.aborted) setVerifiedToken(token)
      } catch {
        if (!controller.signal.aborted) signOut()
      } finally {
        if (!controller.signal.aborted) setChecking(false)
      }
    }
    void verifySession()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [token, verifiedToken])

  return <AuthContext.Provider value={{ authenticated: Boolean(token && verifiedToken === token), sessionToken: token && verifiedToken === token ? token : null, loading: checking, signIn, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
