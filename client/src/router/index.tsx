import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { Spin } from 'antd'
import MainLayout from '@/layouts/MainLayout'
import AdminLayout from '@/layouts/AdminLayout'
import AuthGuard from '@/components/AuthGuard'

const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const Disk = lazy(() => import('@/pages/Disk'))
const Recycle = lazy(() => import('@/pages/Recycle'))
const MyShares = lazy(() => import('@/pages/MyShares'))
const ShareAccess = lazy(() => import('@/pages/ShareAccess'))
const Settings = lazy(() => import('@/pages/Settings'))
const AdminUsers = lazy(() => import('@/pages/Admin/Users'))
const AdminStats = lazy(() => import('@/pages/Admin/Stats'))

const Loading = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <Spin size="large" />
  </div>
)

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<Loading />}>
    <Component />
  </Suspense>
)

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/disk" replace />,
  },
  {
    path: '/login',
    element: withSuspense(Login),
  },
  {
    path: '/register',
    element: withSuspense(Register),
  },
  {
    path: '/s/:shareCode',
    element: withSuspense(ShareAccess),
  },
  {
    path: '/',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      { path: 'disk', element: withSuspense(Disk) },
      { path: 'disk/recycle', element: withSuspense(Recycle) },
      { path: 'disk/shares', element: withSuspense(MyShares) },
      { path: 'settings', element: withSuspense(Settings) },
    ],
  },
  {
    path: '/admin',
    element: (
      <AuthGuard requireAdmin>
        <AdminLayout />
      </AuthGuard>
    ),
    children: [
      { path: '', element: <Navigate to="/admin/stats" replace /> },
      { path: 'users', element: withSuspense(AdminUsers) },
      { path: 'stats', element: withSuspense(AdminStats) },
    ],
  },
])

export default router
