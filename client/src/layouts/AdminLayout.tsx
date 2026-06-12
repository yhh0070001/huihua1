import { Layout, Menu } from 'antd'
import { UserOutlined, BarChartOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import styles from './AdminLayout.module.css'

const { Header, Sider, Content } = Layout

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    { key: '/admin/stats', icon: <BarChartOutlined />, label: '系统统计' },
    { key: '/admin/users', icon: <UserOutlined />, label: '用户管理' },
  ]

  return (
    <Layout className={styles.layout}>
      <Header className={styles.header}>
        <div className={styles.logo}>CloudDisk 管理后台</div>
        <span
          style={{ cursor: 'pointer', color: '#1677ff' }}
          onClick={() => navigate('/disk')}
        >
          <ArrowLeftOutlined /> 返回网盘
        </span>
      </Header>
      <Layout>
        <Sider width={200} className={styles.sider}>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ borderRight: 0 }}
          />
        </Sider>
        <Content className={styles.content}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
