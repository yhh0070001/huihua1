import { useEffect, useState } from 'react'
import { Table, Button, Space, Input, Select, Tag, Popconfirm, message, Modal, Form, InputNumber } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { adminApi } from '@/api/admin'
import { formatSize } from '@/utils/fileHelper'
import dayjs from 'dayjs'

export default function AdminUsers() {
  const [data, setData] = useState<{ list: any[]; total: number }>({ list: [], total: 0 })
  const [loading, setLoading] = useState(false)
  const [params, setParams] = useState({ page: 1, limit: 20, keyword: '', role: '' })
  const [quotaModal, setQuotaModal] = useState<{ visible: boolean; userId: number; current: number }>({
    visible: false, userId: 0, current: 0,
  })
  const [quotaForm] = Form.useForm()

  const load = async () => {
    setLoading(true)
    try {
      const res = await adminApi.getUsers(params)
      setData(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [params])

  const handleStatusToggle = async (id: number, status: string) => {
    const newStatus = status === 'active' ? 'banned' : 'active'
    await adminApi.updateStatus(id, newStatus)
    message.success(newStatus === 'banned' ? '已封禁' : '已解封')
    load()
  }

  const handleResetPassword = async (id: number) => {
    const res = await adminApi.resetPassword(id)
    Modal.info({
      title: '密码已重置',
      content: `新密码：${res.data.newPassword}`,
    })
  }

  const handleUpdateQuota = async (values: { storageLimit: number }) => {
    await adminApi.updateQuota(quotaModal.userId, values.storageLimit * 1024 * 1024 * 1024)
    message.success('配额已更新')
    setQuotaModal({ ...quotaModal, visible: false })
    load()
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '用户名', dataIndex: 'username' },
    { title: '邮箱', dataIndex: 'email' },
    {
      title: '角色',
      dataIndex: 'role',
      width: 80,
      render: (role: string) => {
        const map: Record<string, string> = { admin: 'red', vip: 'gold', user: 'default' }
        return <Tag color={map[role]}>{role.toUpperCase()}</Tag>
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '正常' : '封禁'}
        </Tag>
      ),
    },
    {
      title: '存储使用',
      width: 160,
      render: (_: any, record: any) => (
        <span>{formatSize(record.storageUsed)} / {formatSize(record.storageLimit)}</span>
      ),
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      width: 180,
      render: (d: string) => dayjs(d).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      width: 220,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button
            size="small"
            danger={record.status === 'active'}
            onClick={() => handleStatusToggle(record.id, record.status)}
          >
            {record.status === 'active' ? '封禁' : '解封'}
          </Button>
          <Button
            size="small"
            onClick={() => {
              setQuotaModal({ visible: true, userId: record.id, current: record.storageLimit })
              quotaForm.setFieldValue('storageLimit', Math.round(record.storageLimit / (1024 ** 3)))
            }}
          >
            调整配额
          </Button>
          <Popconfirm title="重置该用户密码？" onConfirm={() => handleResetPassword(record.id)}>
            <Button size="small">重置密码</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: 16 }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <Input
          prefix={<SearchOutlined />}
          placeholder="搜索用户名/邮箱"
          value={params.keyword}
          onChange={(e) => setParams({ ...params, keyword: e.target.value, page: 1 })}
          style={{ width: 240 }}
        />
        <Select
          placeholder="筛选角色"
          allowClear
          value={params.role || undefined}
          onChange={(v) => setParams({ ...params, role: v || '', page: 1 })}
          style={{ width: 120 }}
          options={[
            { value: 'user', label: '普通用户' },
            { value: 'vip', label: 'VIP' },
            { value: 'admin', label: '管理员' },
          ]}
        />
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={data.list}
        loading={loading}
        pagination={{
          total: data.total,
          current: params.page,
          pageSize: params.limit,
          onChange: (page) => setParams({ ...params, page }),
        }}
        size="small"
      />

      <Modal
        title="调整存储配额"
        open={quotaModal.visible}
        onOk={() => quotaForm.submit()}
        onCancel={() => setQuotaModal({ ...quotaModal, visible: false })}
      >
        <Form form={quotaForm} onFinish={handleUpdateQuota}>
          <Form.Item name="storageLimit" label="存储配额 (GB)" rules={[{ required: true }]}>
            <InputNumber min={1} max={1000} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
