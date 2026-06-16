import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import AuthModal from '../components/AuthModal'

interface User {
  id: string
  name: string
  email: string
  plan: 'Free' | 'Starter' | 'Pro' | 'Ultimate'
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (user: User, token: string) => void
  logout: () => void
  openAuthModal: () => void
  closeAuthModal: () => void
  updateUser: (updatedData: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)

  useEffect(() => {
    const savedUser = localStorage.getItem('quicktools_user')
    const savedToken = localStorage.getItem('quicktools_token')
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser))
      setToken(savedToken)
    }
  }, [])

  const login = (userData: User, userToken: string) => {
    setUser(userData)
    setToken(userToken)
    localStorage.setItem('quicktools_user', JSON.stringify(userData))
    localStorage.setItem('quicktools_token', userToken)
    setIsAuthModalOpen(false)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('quicktools_user')
    localStorage.removeItem('quicktools_token')
  }

  const updateUser = (updatedData: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev
      const updatedUser = { ...prev, ...updatedData }
      localStorage.setItem('quicktools_user', JSON.stringify(updatedUser))
      return updatedUser
    })
  }

  const openAuthModal = () => setIsAuthModalOpen(true)
  const closeAuthModal = () => setIsAuthModalOpen(false)

  return (
    <AuthContext.Provider value={{ user, token, login, logout, openAuthModal, closeAuthModal, updateUser }}>
      {children}
      <AuthModal show={isAuthModalOpen} onClose={closeAuthModal} />
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
