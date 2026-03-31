import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useNavigate } from 'react-router-dom'
import type { AuthUser } from '../api/listingsApi'
import { apiLogout, fetchMe } from '../api/listingsApi'
import { clearAuthToken, getAuthToken } from '../lib/authToken'

type AuthContextValue = {
  user: AuthUser | null
  ready: boolean
  refreshUser: () => Promise<void>
  setUserFromLogin: (u: AuthUser | null) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [ready, setReady] = useState(false)

  const refreshUser = useCallback(async () => {
    if (!getAuthToken()) {
      setUser(null)
      return
    }
    try {
      const u = await fetchMe()
      setUser(u)
    } catch {
      clearAuthToken()
      setUser(null)
    }
  }, [])

  useEffect(() => {
    void refreshUser().finally(() => setReady(true))
  }, [refreshUser])

  const setUserFromLogin = useCallback((u: AuthUser | null) => {
    setUser(u)
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiLogout()
    } catch {
      /* server xatosi bo'lsa ham tokenni tozalaymiz */
    }
    clearAuthToken()
    setUser(null)
    navigate('/', { replace: true })
  }, [navigate])

  const value = useMemo(
    () => ({
      user,
      ready,
      refreshUser,
      setUserFromLogin,
      logout,
    }),
    [user, ready, refreshUser, setUserFromLogin, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth AuthProvider ichida ishlatilishi kerak')
  }
  return ctx
}
