import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, setUnauthorizedHandler, tokenStore } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    if (!tokenStore.get()) {
      setLoading(false)
      return
    }
    api
      .get('/auth/me')
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false))
  }, [logout])

  const login = async (email, motDePasse) => {
    const res = await api.post('/auth/login', { email, motDePasse })
    tokenStore.set(res.token)
    setUser(res.user)
    return res.user
  }

  const refresh = async () => setUser(await api.get('/auth/me'))

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refresh }}>{children}</AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export const homeFor = (role) =>
  ({
    ADMIN: '/admin/competitions',
    ORGANISATEUR: '/organisateur/competitions',
    PARTICIPANT: '/participant/competitions',
    JURY: '/jury/invitations',
  })[role] || '/login'
