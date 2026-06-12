import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, message, Empty } from 'antd'
import { DeleteOutlined, UndoOutlined, ClearOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { recycleApi } from '@/api/recycle'
import type { FileItem } from '@/api/file'
import FileIcon from '@/components/FileIcon'
import { formatSize } from '@/utils/fileHelper'
import dayjs from 'dayjs'

export default function Recycle() {
  const [files, setFiles] = useState<FileItem[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await recycleApi.getDeletedFiles()
      setFiles(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleRestore = async (ids: number[]) => {
    await recycleApi.restore(ids)
    message.success('还原成功')
    load()
    setSelectedIds([])
  }

  const handleDelete = async (ids: number[]) => {
    await recycleApi.permanentDelete(ids)
    message.success('已彻底删除')
    load()
    setSelectedIds([])
  }

  const handleClearAll = async () => {
    await recycleApi.clearAll()
    message.success('回收站已清空')
    load()
  }

  const columns: ColumnsType<FileItem> = [
    {
      title: '文件名',
      dataIndex: 'name',
      render: (name: string, record) => (
        <Space>
          <FileIcon type={record.type} extension={record.extension} />
          <span>{name}</span>
        </Space>
      ),
    },
    {
      title: '大小',
      dataIndex: 'size',
      width: 120,
      render: (size: number, record) => record.type === 'folder' ? '-' : formatSize(size),
    },
    {
      title: '删除时间',
      dataIndex: 'deletedAt',
      width: 180,
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '操作',
      width: 160,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<UndoOutlined />} onClick={() => handleRestore([record.id])}>还原</Button>
          <Popconfirm title="彻底删除后无法恢复" onConfirm={() => handleDelete([record.id])}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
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
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>回收站</h3>
        <Space>
          {selectedIds.length > 0 && (
            <>
              <Button icon={<UndoOutlined />} onClick={() => handleRestore(selectedIds)}>
                还原 ({selectedIds.length})
              </Button>
              <Popconfirm title="彻底删除选中文件？" onConfirm={() => handleDelete(selectedIds)}>
                <Button danger icon={<DeleteOutlined />}>删除 ({selectedIds.length})</Button>
              </Popconfirm>
            </>
          )}
          <Popconfirm title="清空回收站？所有文件将被永久删除" onConfirm={handleClearAll}>
            <Button icon={<ClearOutlined />}>清空回收站</Button>
          </Popconfirm>
        </Space>
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={files}
        loading={loading}
        rowSelection={{ selectedRowKeys: selectedIds, onChange: (keys) => setSelectedIds(keys as number[]) }}
        locale={{ emptyText: <Empty description="回收站为空" /> }}
        pagination={{ pageSize: 20 }}
        size="small"
      />
    </div>
  )
}
