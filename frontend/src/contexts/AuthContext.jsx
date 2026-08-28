import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { authApi } from '../api/endpoints'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('swd_user') || 'null')
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('swd_token'))
  const [booting, setBooting] = useState(() => Boolean(localStorage.getItem('swd_token')))

  const persist = (u, t) => {
    setUser(u)
    setToken(t)
    if (u) localStorage.setItem('swd_user', JSON.stringify(u))
    else localStorage.removeItem('swd_user')
    if (t) localStorage.setItem('swd_token', t)
    else localStorage.removeItem('swd_token')
  }

  // On boot, if a token exists, revalidate it with /me.
  useEffect(() => {
    if (!token) {
      setBooting(false)
      return
    }
    authApi
      .me()
      .then((u) => persist(u, token))
      .catch(() => persist(null, null))
      .finally(() => setBooting(false))
  }, []) // eslint-disable-line

  const register = useCallback(async (payload, verificationMethod) => {
    const res = await authApi.register({ ...payload, verification_method: verificationMethod })
    if (res.ok) {
      persist(res.data.user, res.data.token)
      return { ok: true, otp: res.data.otp, user: res.data.user }
    }
    return res
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password })
    if (res.ok) persist(res.data.user, res.data.token)
    return res
  }, [])

  const setSessionUser = useCallback((u) => persist(u, token), [token])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      /* ignore */
    }
    persist(null, null)
  }, [])

  const refreshMe = useCallback(async () => {
    try {
      const u = await authApi.me()
      persist(u, token)
      return u
    } catch {
      return null
    }
  }, [token])

  // Simple auth/API passthrough so pages can call the configured client.
  const value = useMemo(
    () => ({
      user,
      token,
      booting,
      isAdmin: Boolean(user?.is_admin),
      isVerified: Boolean(user?.is_verified),
      register,
      login,
      logout,
      refreshMe,
      setSessionUser,
      api,
    }),
    [user, token, booting, register, login, logout, refreshMe, setSessionUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
