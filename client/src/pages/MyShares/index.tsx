import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, message, Tag, Typography, Empty } from 'antd'
import { DeleteOutlined, CopyOutlined } from '@ant-design/icons'
import { shareApi } from '@/api/share'
import dayjs from 'dayjs'

export default function MyShares() {
  const [shares, setShares] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await shareApi.getMyShares()
      setShares(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleCancel = async (id: number) => {
    await shareApi.cancelShare(id)
    message.success('分享已取消')
    load()
  }

  const copyLink = async (shareCode: string, extractCode?: string) => {
    const url = `${window.location.origin}/s/${shareCode}`
    const text = extractCode ? `链接：${url}\n提取码：${extractCode}` : url
    await navigator.clipboard.writeText(text)
    message.success('已复制')
  }

  const columns = [
    {
      title: '文件名',
      dataIndex: ['file', 'name'],
      render: (name: string) => <Typography.Text>{name}</Typography.Text>,
    },
    {
      title: '提取码',
      dataIndex: 'extractCode',
      width: 100,
      render: (code: string) => code ? <Tag>{code}</Tag> : <Tag color="green">无需提取码</Tag>,
    },
    {
      title: '权限',
      dataIndex: 'permission',
      width: 100,
      render: (p: string) => p === 'download' ? <Tag color="blue">可下载</Tag> : <Tag>仅查看</Tag>,
    },
    {
      title: '过期时间',
      dataIndex: 'expireAt',
      width: 180,
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : <Tag color="green">永久</Tag>,
    },
    {
      title: '浏览/下载',
      width: 120,
      render: (_: any, record: any) => `${record.viewCount} / ${record.downloadCount}`,
    },
    {
      title: '操作',
      width: 160,
      render: (_: any, record: any) => (
        <Space>
          <Button size="small" icon={<CopyOutlined />} onClick={() => copyLink(record.shareCode, record.extractCode)}>
            复制链接
          </Button>
          <Popconfirm title="取消分享？" onConfirm={() => handleCancel(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>取消</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 14,
      padding: 20,
      boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
    }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>我的分享</h3>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={shares}
        loading={loading}
        locale={{ emptyText: <Empty description="暂无分享" /> }}
        pagination={{ pageSize: 20 }}
        size="small"
      />
    </div>
  )
}
