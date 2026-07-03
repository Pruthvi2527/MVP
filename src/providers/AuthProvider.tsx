import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Profile } from '@/types'
import { authService } from '@/services/auth.service'
import { profileService } from '@/services/profile.service'

interface AuthContextValue {
  user: Profile | null
  loading: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshProfile = async () => {
    const session = await authService.getSession()
    if (!session?.user) {
      setUser(null)
      return
    }
    const profile = await profileService.getById(session.user.id)
    setUser(profile)
  }

  useEffect(() => {
    refreshProfile()
      .catch(() => setUser(null))
      .finally(() => setLoading(false))

    const subscription = authService.onAuthStateChange(async (userId) => {
      if (!userId) {
        setUser(null)
        return
      }
      try {
        const profile = await profileService.getById(userId)
        setUser(profile)
      } catch {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await authService.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
