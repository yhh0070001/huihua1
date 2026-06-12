import request from './request'
import axios from 'axios'

export interface LoginResult {
  accessToken: string
  user: UserInfo
}

export interface UserInfo {
  id: number
  username: string
  email: string
  nickname?: string
  avatarUrl?: string
  role: 'user' | 'vip' | 'admin'
  status: string
  storageLimit: number
  storageUsed: number
  emailVerified: boolean
  createdAt: string
}

export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    request.post<any, { success: boolean; data: any }>('/auth/register', data),

  login: (data: { account: string; password: string }) =>
    request.post<any, { success: boolean; data: LoginResult }>('/auth/login', data),

  logout: () => request.post('/auth/logout'),

  refresh: () => axios.post('/api/auth/refresh', {}, { withCredentials: true }),
}
