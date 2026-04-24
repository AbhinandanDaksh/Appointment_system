import { useCallback, useMemo, useState } from 'react'
import * as authApi from '../api/auth'
import { getToken } from '../api/client'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const t = getToken()
    if (!t) return null
    try {
      const payload = JSON.parse(atob(t.split('.')[1]))
      return { id: Number(payload.sub), email: payload.email }
    } catch {
      return null
    }
  })

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password)
    setUser(data.user)
    return data
  }, [])

  const register = useCallback(async (email, password) => {
    const data = await authApi.register(email, password)
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(() => {
    authApi.logout()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
