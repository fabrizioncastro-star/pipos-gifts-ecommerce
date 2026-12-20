import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../utils/api'

const AuthContext = createContext(null)

// La autenticación real vive en el servidor (PHP + sesión con cookie
// HttpOnly). El frontend solo pregunta "¿hay sesión?" y muestra u
// oculta el panel — el API rechaza igualmente cualquier petición
// admin sin sesión válida.
export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)

  useEffect(() => {
    api('auth.php')
      .then((d) => setIsAuthenticated(Boolean(d?.authenticated)))
      .catch(() => setIsAuthenticated(false))
      .finally(() => setAuthChecked(true))
  }, [])

  async function login(username, password) {
    try {
      await api('auth.php', { method: 'POST', body: { action: 'login', username, password } })
      setIsAuthenticated(true)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  async function logout() {
    try {
      await api('auth.php', { method: 'POST', body: { action: 'logout' } })
    } catch {
      // aunque falle la red, cerramos la sesión local
    }
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, authChecked, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
