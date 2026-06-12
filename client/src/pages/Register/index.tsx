import { Form, Input, Button, Divider, message } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { useRef, useEffect } from 'react'
import styles from '../Login/index.module.css'

export default function Register() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const cardRef = useRef<HTMLDivElement>(null)

  const handleRegister = async (values: any) => {
    try {
      await authApi.register({
        username: values.username,
        email: values.email,
        password: values.password,
      })
      message.success('注册成功，请登录')
      navigate('/login')
    } catch {
      // handled by interceptor
    }
  }

  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect()
      const rx = ((e.clientY - rect.top) - rect.height / 2) / 22
      const ry = (rect.width / 2 - (e.clientX - rect.left)) / 22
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
      <div className={styles.aurora}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.orb3} />
      </div>
      <div className={styles.noise} />
      <div className={styles.particles}>
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
      </div>

      <div className={styles.card} ref={cardRef}>
        <div className={styles.header}>
          <div className={styles.logoMark}>✨</div>
          <div className={styles.title}>创建账号</div>
          <div className={styles.subtitle}>加入 ZiLDisk，开始云端之旅</div>
        </div>

        <Form form={form} onFinish={handleRegister} layout="vertical" size="large">
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, message: '至少 3 个字符' },
              { pattern: /^[a-zA-Z0-9_]+$/, message: '只能包含字母、数字、下划线' },
            ]}
            className={styles.formItem}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" className={styles.input} />
          </Form.Item>
          <Form.Item
            name="email"
            rules={[{ required: true, type: 'email', message: '请输入有效邮箱' }]}
            className={styles.formItem}
          >
            <Input prefix={<MailOutlined />} placeholder="邮箱" className={styles.input} />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, min: 8, message: '密码至少 8 位' }]}
            className={styles.formItem}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码（至少 8 位）" className={styles.input} />
          </Form.Item>
          <Form.Item
            name="confirm"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) return Promise.resolve()
                  return Promise.reject(new Error('两次密码不一致'))
                },
              }),
            ]}
            className={styles.formItem}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="确认密码" className={styles.input} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" block className={styles.submitBtn}>
              注册
            </Button>
          </Form.Item>
        </Form>

        <Divider className={styles.divider} />
        <div className={styles.footer}>
          已有账号？{' '}
          <Link to="/login" className={styles.link}>立即登录</Link>
        </div>
      </div>
    </div>
  )
}
