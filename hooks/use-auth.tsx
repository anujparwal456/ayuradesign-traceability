"use client"

import { useState, useEffect, useContext, createContext, type ReactNode } from "react"
import type { User } from "@/lib/types"
import { findUser } from "@/lib/mock-data"

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string, role: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for stored user session on mount
    const storedUser = localStorage.getItem('ayura-user')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        console.error('Error parsing stored user:', error)
        localStorage.removeItem('ayura-user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string, role: string): Promise<boolean> => {
    setLoading(true)
    
    try {
      // Mock authentication - simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Demo credentials for any role
      if (email === 'demo@ayura.com' && password === 'demo123') {
        const mockUser = findUser(email, role)
        if (mockUser) {
          setUser(mockUser)
          localStorage.setItem('ayura-user', JSON.stringify(mockUser))
          return true
        }
      }
      
      // Check if user exists for this role with standard credentials
      const foundUser = findUser(email, role)
      if (foundUser && password === 'password') { // Mock password check
        setUser(foundUser)
        localStorage.setItem('ayura-user', JSON.stringify(foundUser))
        return true
      }
      
      return false
    } catch (error) {
      console.error('Login error:', error)
      return false
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('ayura-user')
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
