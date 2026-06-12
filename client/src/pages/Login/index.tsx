import { Form, Input, Button, Divider, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/useAuthStore'
import { useEffect, useRef } from 'react'
import ThemeToggle from '@/components/ThemeToggle'
import BackgroundToggle from '@/components/BackgroundToggle'
import styles from './index.module.css'

export default function Login() {
  const navigate = useNavigate()
  const { setAccessToken, setUser } = useAuthStore()
  const [form] = Form.useForm()
  const cardRef = useRef<HTMLDivElement>(null)

  const handleLogin = async (values: { account: string; password: string }) => {
    try {
      const res = await authApi.login(values)
      setAccessToken(res.data.accessToken)
      setUser(res.data.user)
      message.success('欢迎回来')
      navigate('/disk')
    } catch {
      // handled by interceptor
    }
  }

  // 3D tilt on mouse move
  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const cx = rect.width / 2
      const cy = rect.height / 2
      const rx = (y - cy) / 22
      const ry = (cx - x) / 22
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`
    }

    const handleMouseLeave = () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)'
    }

    card.addEventListener('mousemove', handleMouseMove)
    card.addEventListener('mouseleave', handleMouseLeave)
    return () => {
      card.removeEventListener('mousemove', handleMouseMove)
      card.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <div className={styles.container}>
      {/* Top-right controls */}
      <div className={styles.themeToggleWrap}>
        <BackgroundToggle />
        <ThemeToggle />
      </div>

      {/* Aurora background */}
      <div className={styles.aurora}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.orb3} />
      </div>

      {/* Noise overlay */}
      <div className={styles.noise} />

      {/* Floating particles */}
      <div className={styles.particles}>
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
      </div>

      {/* Glass card */}
      <div className={styles.card} ref={cardRef}>
        <div className={styles.header}>
          <div className={styles.logoMark}>☁️</div>
          <div className={styles.title}>ZiLDisk</div>
          <div className={styles.subtitle}>安全、高速的云端存储</div>
        </div>

        <Form form={form} onFinish={handleLogin} layout="vertical" size="large">
          <Form.Item
            name="account"
            rules={[{ required: true, message: '请输入用户名或邮箱' }]}
            className={styles.formItem}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="用户名或邮箱"
              className={styles.input}
            />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
            className={styles.formItem}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
              className={styles.input}
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              block
              className={styles.submitBtn}
            >
              登录
            </Button>
          </Form.Item>
        </Form>

        <Divider className={styles.divider} />

        <div className={styles.footer}>
          没有账号？{' '}
          <Link to="/register" className={styles.link}>
            立即注册
          </Link>
        </div>
      </div>
    </div>
  )
}
