import { create } from 'zustand'
import type { User } from '../types'
import { authService } from '../services/authService'

interface AuthState {
  user: User | null
  loading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      await authService.login(email, password)
      const user = await authService.getMe()
      set({ user, loading: false })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Login failed'
      set({ error: msg, loading: false })
      throw err
    }
  },

  register: async (name, email, password) => {
    set({ loading: true, error: null })
    try {
      await authService.register(name, email, password)
      await authService.login(email, password)
      const user = await authService.getMe()
      set({ user, loading: false })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Registration failed'
      set({ error: msg, loading: false })
      throw err
    }
  },

  logout: () => {
    authService.logout()
    set({ user: null })
  },

  fetchMe: async () => {
    if (!authService.isAuthenticated()) return
    set({ loading: true })
    try {
      const user = await authService.getMe()
      set({ user, loading: false })
    } catch {
      authService.logout()
      set({ user: null, loading: false })
    }
  },

  clearError: () => set({ error: null }),
}))
