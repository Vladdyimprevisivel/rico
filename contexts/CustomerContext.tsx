'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'

export interface Customer {
  id: number
  name: string
  email: string
  phone?: string
  address?: string
  createdAt: string
}

interface CustomerContextValue {
  customer: Customer | null
  loading: boolean
  login: (email: string, password: string) => Promise<string | null>
  register: (name: string, email: string, password: string, phone?: string) => Promise<string | null>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const CustomerContext = createContext<CustomerContextValue | null>(null)

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/customer/me')
      if (res.ok) {
        const data = await res.json()
        setCustomer(data.customer)
      } else {
        setCustomer(null)
      }
    } catch {
      setCustomer(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const login = async (email: string, password: string): Promise<string | null> => {
    const res = await fetch('/api/customer/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (res.ok) { setCustomer(data.customer); return null }
    return data.error || 'Erro ao fazer login'
  }

  const register = async (name: string, email: string, password: string, phone?: string): Promise<string | null> => {
    const res = await fetch('/api/customer/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, phone }),
    })
    const data = await res.json()
    if (res.ok) { setCustomer(data.customer); return null }
    return data.error || 'Erro ao criar conta'
  }

  const logout = async () => {
    await fetch('/api/customer/logout', { method: 'POST' })
    setCustomer(null)
  }

  return (
    <CustomerContext.Provider value={{ customer, loading, login, register, logout, refresh }}>
      {children}
    </CustomerContext.Provider>
  )
}

export function useCustomer() {
  const ctx = useContext(CustomerContext)
  if (!ctx) throw new Error('useCustomer must be inside CustomerProvider')
  return ctx
}
