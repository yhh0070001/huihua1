import { useRef, useState, useCallback } from 'react'
import {
  Button, Space, Input, Table, Empty, Tooltip, message,
  Modal, Form, Popconfirm, Dropdown,
} from 'antd'
import {
  UploadOutlined, FolderAddOutlined, AppstoreOutlined, UnorderedListOutlined,
  MoreOutlined, DownloadOutlined, ShareAltOutlined, EditOutlined, DeleteOutlined,
  EyeOutlined, SearchOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useFileStore } from '@/store/useFileStore'
import { fileApi, type FileItem } from '@/api/file'
import { shareApi } from '@/api/share'
import { useUpload } from '@/hooks/useUpload'
import { useFileList } from '@/hooks/useFileList'
import BreadcrumbNav from '@/components/BreadcrumbNav'
import FileIcon from '@/components/FileIcon'
import FilePreview from '@/components/FilePreview'
import { formatSize } from '@/utils/fileHelper'
import dayjs from 'dayjs'
import styles from './index.module.css'

export default function Disk() {
  const { files, selectedIds, setSelectedIds, viewMode, setViewMode, currentPath, setCurrentPath, setFiles, getCurrentParentId } = useFileStore()
  const { loadFiles } = useFileList()
  const { uploadFiles } = useUpload(loadFiles)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [createFolderVisible, setCreateFolderVisible] = useState(false)
  const [shareVisible, setShareVisible] = useState(false)
  const [renameVisible, setRenameVisible] = useState(false)
  const [currentFile, setCurrentFile] = useState<FileItem | null>(null)
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null)
  const [previewType, setPreviewType] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [folderForm] = Form.useForm()
  const [renameForm] = Form.useForm()
  const [shareForm] = Form.useForm()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) uploadFiles(files)
    e.target.value = ''
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) uploadFiles(files)
  }, [uploadFiles])

  const handleFolderOpen = async (folder: FileItem) => {
    const newPath = [...currentPath, { id: folder.id, name: folder.name }]
    setCurrentPath(newPath)
    try {
      const res = await fileApi.getFiles({ parentId: folder.id })
      setFiles(res.data)
    } catch {
      message.error('打开文件夹失败')
    }
  }

  const handlePreview = async (file: FileItem) => {
    if (file.type === 'folder') {
      handleFolderOpen(file)
      return
    }
    try {
      const res = await fileApi.getPreview(file.id)
      setPreviewFile(res.data.file)
      setPreviewType(res.data.previewType)
    } catch {}
  }

  const handleDownload = async (file: FileItem) => {
    try {
      message.loading({ content: '准备下载...', key: 'download' })
      const response = await fetch(fileApi.getDownloadUrl(file.id), {
        headers: {
          Authorization: `Bearer ${(await import('@/store/useAuthStore')).useAuthStore.getState().accessToken}`,
        },
      })
      if (!response.ok) throw new Error('下载失败')
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = blobUrl
      a.download = file.name
      a.click()
      URL.revokeObjectURL(blobUrl)
      message.success({ content: '下载成功', key: 'download' })
    } catch {
      message.error({ content: '下载失败', key: 'download' })
    }
  }

  const handleDelete = async (fileIds: number[]) => {
    try {
      await fileApi.delete(fileIds)
      message.success('已移入回收站')
      loadFiles()
      setSelectedIds([])
    } catch {}
  }

  const handleRename = async (values: { name: string }) => {
    if (!currentFile) return
    try {
      await fileApi.rename(currentFile.id, values.name)
      message.success('重命名成功')
      setRenameVisible(false)
      loadFiles()
    } catch {}
  }

  const handleCreateFolder = async (values: { name: string }) => {
    try {
      const parentId = getCurrentParentId()
      await fileApi.createFolder({ name: values.name, parentId: parentId || undefined })
      message.success('文件夹创建成功')
      setCreateFolderVisible(false)
      folderForm.resetFields()
      loadFiles()
    } catch {}
  }

  const handleShare = async (values: any) => {
    if (!currentFile) return
    try {
      const res = await shareApi.createShare({
        fileId: currentFile.id,
        withExtractCode: values.withExtractCode,
        permission: values.permission,
        expireDays: values.expireDays,
      })
      const shareUrl = `${window.location.origin}/s/${res.data.shareCode}`
      const text = res.data.extractCode
        ? `链接：${shareUrl}\n提取码：${res.data.extractCode}`
        : `链接：${shareUrl}`
      await navigator.clipboard.writeText(text)
      message.success('分享链接已复制到剪贴板')
      setShareVisible(false)
    } catch {}
  }

  const getFileMenuItems = (file: FileItem) => [
    { key: 'preview', icon: <EyeOutlined />, label: '预览', onClick: () => handlePreview(file) },
    { key: 'download', icon: <DownloadOutlined />, label: '下载', onClick: () => handleDownload(file), disabled: file.type === 'folder' },
    { key: 'rename', icon: <EditOutlined />, label: '重命名', onClick: () => { setCurrentFile(file); renameForm.setFieldValue('name', file.name); setRenameVisible(true) } },
    { key: 'share', icon: <ShareAltOutlined />, label: '分享', onClick: () => { setCurrentFile(file); setShareVisible(true) } },
    { type: 'divider' as const },
    { key: 'delete', icon: <DeleteOutlined />, label: '删除', danger: true, onClick: () => handleDelete([file.id]) },
  ]

  const columns: ColumnsType<FileItem> = [
    {
      title: '文件名',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record) => (
        <Space
          style={{ cursor: 'pointer' }}
          onDoubleClick={() => handlePreview(record)}
        >
          <FileIcon type={record.type} extension={record.extension} />
          <span>{name}</span>
        </Space>
      ),
    },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
      width: 120,
      render: (size: number, record) => record.type === 'folder' ? '-' : formatSize(size),
    },
    {
      title: '修改时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 60,
      render: (_, record) => (
        <Dropdown menu={{ items: getFileMenuItems(record) }} trigger={['click']}>
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ]

  return (
    <div
      className={styles.container}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragging(false) }}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <BreadcrumbNav />
        <Space>
          <Button type="primary" icon={<UploadOutlined />} onClick={() => fileInputRef.current?.click()}>
            上传文件
          </Button>
          <Button icon={<FolderAddOutlined />} onClick={() => setCreateFolderVisible(true)}>
            新建文件夹
          </Button>
          {selectedIds.length > 0 && (
            <Popconfirm
              title={`删除 ${selectedIds.length} 个文件？`}
              onConfirm={() => handleDelete(selectedIds)}
            >
              <Button danger icon={<DeleteOutlined />}>删除 ({selectedIds.length})</Button>
            </Popconfirm>
          )}
          <Input
            placeholder="搜索文件"
            prefix={<SearchOutlined />}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onPressEnter={() => loadFiles(searchKeyword)}
            style={{ width: 200 }}
          />
          <Tooltip title="列表视图">
            <Button
              type={viewMode === 'list' ? 'primary' : 'default'}
              icon={<UnorderedListOutlined />}
              onClick={() => setViewMode('list')}
            />
          </Tooltip>
          <Tooltip title="网格视图">
            <Button
              type={viewMode === 'grid' ? 'primary' : 'default'}
              icon={<AppstoreOutlined />}
              onClick={() => setViewMode('grid')}
            />
          </Tooltip>
        </Space>
      </div>

      {/* File List */}
      {viewMode === 'list' ? (
        <div className={styles.listWrapper} style={{ position: 'relative' }}>
          {isDragging && <div className={styles.dropOverlay}>松开以上传文件</div>}
          <Table
            rowKey="id"
            columns={columns}
            dataSource={files}
            rowSelection={{
              selectedRowKeys: selectedIds,
              onChange: (keys) => setSelectedIds(keys as number[]),
            }}
            locale={{ emptyText: <Empty description="暂无文件，拖拽或点击上传" /> }}
            pagination={false}
            size="small"
          />
        </div>
      ) : (
        <div className={styles.gridView} style={{ position: 'relative' }}>
          {isDragging && <div className={styles.dropOverlay}>松开以上传文件</div>}
          {files.length === 0 ? (
            <Empty description="暂无文件，拖拽或点击上传" style={{ margin: '60px auto' }} />
          ) : (
            files.map((file) => (
              <div
                key={file.id}
                className={`${styles.gridItem} ${selectedIds.includes(file.id) ? styles.selected : ''}`}
                onClick={() => {
                  const ids = selectedIds.includes(file.id)
                    ? selectedIds.filter((id) => id !== file.id)
                    : [...selectedIds, file.id]
                  setSelectedIds(ids)
                }}
                onDoubleClick={() => handlePreview(file)}
              >
                <div className={styles.gridIcon}>
                  <FileIcon type={file.type} extension={file.extension} size={40} />
                </div>
                <div className={styles.gridName}>{file.name}</div>
                <div className={styles.gridSize}>
                  {file.type === 'folder' ? '文件夹' : formatSize(file.size)}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modals */}
      <Modal
        title="新建文件夹"
        open={createFolderVisible}
        onOk={() => folderForm.submit()}
        onCancel={() => { setCreateFolderVisible(false); folderForm.resetFields() }}
      >
        <Form form={folderForm} onFinish={handleCreateFolder}>
          <Form.Item name="name" rules={[{ required: true, message: '请输入文件夹名称' }]}>
            <Input placeholder="文件夹名称" autoFocus />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="重命名"
        open={renameVisible}
        onOk={() => renameForm.submit()}
        onCancel={() => setRenameVisible(false)}
      >
        <Form form={renameForm} onFinish={handleRename}>
          <Form.Item name="name" rules={[{ required: true, message: '请输入新名称' }]}>
            <Input autoFocus />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`分享 "${currentFile?.name}"`}
        open={shareVisible}
        onOk={() => shareForm.submit()}
        onCancel={() => setShareVisible(false)}
      >
        <Form
          form={shareForm}
          onFinish={handleShare}
          initialValues={{ withExtractCode: true, permission: 'download', expireDays: 7 }}
          layout="vertical"
        >
          <Form.Item name="withExtractCode" label="设置提取码">
            <Dropdown
              menu={{
                items: [
                  { key: 'true', label: '开启提取码' },
                  { key: 'false', label: '关闭提取码（任何人可访问）' },
                ],
                onClick: ({ key }) => shareForm.setFieldValue('withExtractCode', key === 'true'),
              }}
            >
              <Button>
                {shareForm.getFieldValue('withExtractCode') ? '开启提取码' : '关闭提取码'}
              </Button>
            </Dropdown>
          </Form.Item>
          <Form.Item name="permission" label="权限">
            <Dropdown
              menu={{
                items: [
                  { key: 'view', label: '仅查看' },
                  { key: 'download', label: '可下载' },
                ],
                onClick: ({ key }) => shareForm.setFieldValue('permission', key),
              }}
            >
              <Button>
                {shareForm.getFieldValue('permission') === 'download' ? '可下载' : '仅查看'}
              </Button>
            </Dropdown>
          </Form.Item>
          <Form.Item name="expireDays" label="有效期">
            <Dropdown
              menu={{
                items: [
                  { key: '1', label: '1天' },
                  { key: '7', label: '7天' },
                  { key: '30', label: '30天' },
                  { key: '', label: '永久' },
                ],
                onClick: ({ key }) => shareForm.setFieldValue('expireDays', key ? Number(key) : undefined),
              }}
            >
              <Button>
                {shareForm.getFieldValue('expireDays')
                  ? `${shareForm.getFieldValue('expireDays')}天`
                  : '永久'}
              </Button>
            </Dropdown>
          </Form.Item>
        </Form>
      </Modal>

      <FilePreview
        file={previewFile}
        previewType={previewType}
        onClose={() => setPreviewFile(null)}
      />
    </div>
  )
}
