import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // { email, role }
  const [token, setToken] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem('auth')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setUser(parsed.user || null)
        setToken(parsed.token || null)
      } catch {}
    }
  }, [])

  const login = async ({ email, password, role = 'patient' }) => {
    const res = await fetch(`/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    })

    let data
    try {
      data = await res.json()
    } catch (e) {
      // fallback if non-JSON
    }

    if (!res.ok) {
      const message = data?.message || 'Login failed'
      throw new Error(message)
    }

    const authUser = data?.user || { email, role: data?.role || role }
    const authToken = data?.token
    if (!authToken || !authUser?.role) {
      throw new Error('Invalid login response')
    }
    setUser(authUser)
    setToken(authToken)
    localStorage.setItem('auth', JSON.stringify({ user: authUser, token: authToken }))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('auth')
  }

  const register = async ({ name, email, password }) => {
    const res = await fetch(`/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })

    let data
    try {
      data = await res.json()
    } catch (e) {
      // fallback if non-JSON
    }

    if (!res.ok) {
      const message = data?.message || 'Registration failed'
      throw new Error(message)
    }

    const authUser = data?.user || { email, name, role: 'patient' }
    const authToken = data?.token
    if (!authToken) {
      throw new Error('Invalid registration response')
    }
    setUser(authUser)
    setToken(authToken)
    localStorage.setItem('auth', JSON.stringify({ user: authUser, token: authToken }))
  }

  const value = useMemo(() => ({ user, token, login, logout, register }), [user, token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
