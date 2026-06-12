import { useEffect } from 'react'
import { Layout, Menu, Avatar, Dropdown } from 'antd'
import {
  CloudOutlined, FolderOutlined, PictureOutlined, FileOutlined,
  VideoCameraOutlined, AudioOutlined, DeleteOutlined, ShareAltOutlined,
  UserOutlined, LogoutOutlined, SettingOutlined, AppstoreOutlined,
} from '@ant-design/icons'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { authApi } from '@/api/auth'
import { userApi } from '@/api/user'
import { useState } from 'react'
import { formatSize } from '@/utils/fileHelper'
import UploadPanel from '@/components/UploadPanel'
import { useThemeStore } from '@/store/useThemeStore'
import ThemeToggle from '@/components/ThemeToggle'
import BackgroundToggle from '@/components/BackgroundToggle'
import styles from './MainLayout.module.css'

const { Header, Sider, Content } = Layout

export default function MainLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const [storage, setStorage] = useState({ used: 0, limit: 0, percentage: 0 })
  const { theme } = useThemeStore()

  // Apply data-theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    userApi.getStorage().then((res) => setStorage(res.data)).catch(() => {})
  }, [])

  const handleLogout = async () => {
    await authApi.logout()
    logout()
    navigate('/login')
  }

  const sideMenuItems = [
    { key: '/disk', icon: <FolderOutlined />, label: '全部文件' },
    { key: '/disk?type=image', icon: <PictureOutlined />, label: '图片' },
    { key: '/disk?type=document', icon: <FileOutlined />, label: '文档' },
    { key: '/disk?type=video', icon: <VideoCameraOutlined />, label: '视频' },
    { key: '/disk?type=audio', icon: <AudioOutlined />, label: '音乐' },
    { type: 'divider' as const },
    { key: '/disk/recycle', icon: <DeleteOutlined />, label: '回收站' },
    { key: '/disk/shares', icon: <ShareAltOutlined />, label: '我的分享' },
  ]

  const userMenuItems = [
    { key: 'settings', icon: <SettingOutlined />, label: '个人设置', onClick: () => navigate('/settings') },
    user?.role === 'admin' ? { key: 'admin', icon: <AppstoreOutlined />, label: '管理后台', onClick: () => navigate('/admin') } : null,
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
  ].filter(Boolean)

  const isDanger = storage.percentage > 80

  return (
    <Layout className={styles.layout}>
      {/* Dynamic parallax background */}
      <div className="parallax-bg">
        <div className="orb-1" />
        <div className="orb-2" />
        <div className="orb-3" />
        <div className="orb-4" />
        <div className="mesh" />
      </div>

      <Header className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <CloudOutlined style={{ fontSize: 16, color: 'var(--text-secondary)' }} />
          </div>
          ZiLDisk
        </div>
        <div className={styles.headerRight}>
          <BackgroundToggle />
          <ThemeToggle />
          <Dropdown menu={{ items: userMenuItems as any }} placement="bottomRight">
            <div className={styles.userTrigger}>
              <Avatar
                size={28}
                src={user?.avatarUrl}
                icon={<UserOutlined />}
                style={{ flexShrink: 0 }}
              />
              <span>{user?.nickname || user?.username}</span>
            </div>
          </Dropdown>
        </div>
      </Header>

      <Layout>
        <Sider width={200} className={styles.sider}>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname + location.search]}
            items={sideMenuItems}
            onClick={({ key }) => navigate(key)}
            style={{ height: 'calc(100% - 90px)', borderRight: 0, paddingTop: 8 }}
          />
          <div className={styles.storageInfo}>
            <div className={styles.storageLabel}>
              <span className={styles.storageLabelText}>存储空间</span>
              <span className={styles.storageNumbers}>
                {formatSize(storage.used)} / {formatSize(storage.limit)}
              </span>
            </div>
            <div className={styles.storageBar}>
              <div
                className={`${styles.storageBarFill} ${isDanger ? styles.storageBarFillDanger : ''}`}
                style={{ width: `${Math.min(storage.percentage, 100)}%` }}
              />
            </div>
          </div>
        </Sider>

        <Content className={styles.content}>
          <Outlet />
        </Content>
      </Layout>

      <UploadPanel />
    </Layout>
  )
}
