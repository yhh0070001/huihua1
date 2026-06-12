import axios from 'axios'
import { message } from 'antd'
import { useAuthStore } from '@/store/useAuthStore'

const request = axios.create({
  baseURL: '/api',
  timeout: 30000,
  withCredentials: true,
})

let isRefreshing = false
let pendingQueue: Array<(token: string) => void> = []

request.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          pendingQueue.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            resolve(request(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const res = await axios.post('/api/auth/refresh', {}, { withCredentials: true })
        const newToken = res.data.data.accessToken
        useAuthStore.getState().setAccessToken(newToken)
        pendingQueue.forEach((cb) => cb(newToken))
        pendingQueue = []
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return request(originalRequest)
      } catch {
        useAuthStore.getState().logout()
        window.location.href = '/login'
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }

    const msg = error.response?.data?.message || '请求失败'
    message.error(msg)
    return Promise.reject(error)
  },
)

export default request
