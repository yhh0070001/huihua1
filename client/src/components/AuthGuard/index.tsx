import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Spin } from 'antd'
import { useAuthStore } from '@/store/useAuthStore'
import { userApi } from '@/api/user'

interface AuthGuardProps {
  children: React.ReactNode
  requireAdmin?: boolean
}

export default function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const { user, setUser, accessToken } = useAuthStore()
  const [loading, setLoading] = useState(!user)

  useEffect(() => {
    if (!user && accessToken) {
      userApi.getProfile().then((res) => {
        setUser(res.data)
      }).catch(() => {
        useAuthStore.getState().logout()
      }).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!accessToken || !user) {
    return <Navigate to="/login" replace />
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/disk" replace />
  }

  return <>{children}</>
}
