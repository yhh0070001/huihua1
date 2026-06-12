import { Form, Input, Button, Avatar, Upload, message, Tabs } from 'antd'
import { UserOutlined, CameraOutlined } from '@ant-design/icons'
import { useAuthStore } from '@/store/useAuthStore'
import { userApi } from '@/api/user'
import styles from './index.module.css'

export default function Settings() {
  const { user, setUser } = useAuthStore()
  const [profileForm] = Form.useForm()
  const [passwordForm] = Form.useForm()

  const handleUpdateProfile = async (values: any) => {
    try {
      const res = await userApi.updateProfile(values)
      setUser(res as any)
      message.success('资料更新成功')
    } catch {}
  }

  const handleChangePassword = async (values: any) => {
    try {
      await userApi.changePassword(values)
      message.success('密码修改成功')
      passwordForm.resetFields()
    } catch {}
  }

  const handleAvatarUpload = async (file: File) => {
    const formData = new FormData()
    formData.append('avatar', file)
    try {
      const res = await userApi.uploadAvatar(formData)
      if (user) setUser({ ...user, avatarUrl: res.data.avatarUrl })
      message.success('头像更新成功')
    } catch {}
    return false
  }

  const tabs = [
    {
      key: 'profile',
      label: '个人资料',
      children: (
        <div className={styles.card}>
          <div className={styles.avatarSection}>
            <Upload showUploadList={false} beforeUpload={handleAvatarUpload}>
              <div className={styles.avatarWrapper}>
                <Avatar size={72} src={user?.avatarUrl} icon={<UserOutlined />} className={styles.avatar} />
                <div className={styles.avatarOverlay}>
                  <CameraOutlined style={{ fontSize: 18 }} />
                </div>
              </div>
            </Upload>
            <div className={styles.avatarHint}>点击更换头像</div>
          </div>
          <Form
            form={profileForm}
            layout="vertical"
            initialValues={{ nickname: user?.nickname, email: user?.email }}
            onFinish={handleUpdateProfile}
          >
            <Form.Item label="用户名">
              <Input value={user?.username} disabled />
            </Form.Item>
            <Form.Item name="nickname" label="昵称">
              <Input placeholder="设置昵称" />
            </Form.Item>
            <Form.Item name="email" label="邮箱" rules={[{ type: 'email' }]}>
              <Input />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">保存更改</Button>
            </Form.Item>
          </Form>
        </div>
      ),
    },
    {
      key: 'security',
      label: '安全设置',
      children: (
        <div className={styles.card}>
          <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
            <Form.Item name="oldPassword" label="当前密码" rules={[{ required: true }]}>
              <Input.Password />
            </Form.Item>
            <Form.Item name="newPassword" label="新密码" rules={[{ required: true, min: 8 }]}>
              <Input.Password />
            </Form.Item>
            <Form.Item
              name="confirm"
              label="确认新密码"
              dependencies={['newPassword']}
              rules={[
                { required: true },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) return Promise.resolve()
                    return Promise.reject(new Error('两次密码不一致'))
                  },
                }),
              ]}
            >
              <Input.Password />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">修改密码</Button>
            </Form.Item>
          </Form>
        </div>
      ),
    },
  ]

  return (
    <div className={styles.container}>
      <h3 className={styles.pageTitle}>个人设置</h3>
      <Tabs items={tabs} />
    </div>
  )
}
