import { create } from 'zustand'
import type { UserInfo } from '@/api/auth'

interface AuthState {
  accessToken: string | null
  user: UserInfo | null
  setAccessToken: (token: string) => void
  setUser: (user: UserInfo) => void
  logout: () => void
  isAdmin: () => boolean
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  setAccessToken: (token) => set({ accessToken: token }),
  setUser: (user) => set({ user }),
  logout: () => set({ accessToken: null, user: null }),
  isAdmin: () => get().user?.role === 'admin',
}))
