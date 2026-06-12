import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Input, Button, Space, Typography, message, Empty } from 'antd'
import { DownloadOutlined, LockOutlined, CloudOutlined } from '@ant-design/icons'
import { shareApi } from '@/api/share'
import FileIcon from '@/components/FileIcon'
import { formatSize } from '@/utils/fileHelper'
import dayjs from 'dayjs'
import styles from './index.module.css'

export default function ShareAccess() {
  const { shareCode } = useParams<{ shareCode: string }>()
  const [shareInfo, setShareInfo] = useState<any>(null)
  const [needCode, setNeedCode] = useState(false)
  const [extractCode, setExtractCode] = useState('')
  const [file, setFile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [verified, setVerified] = useState(false)

  useEffect(() => {
    if (!shareCode) return
    shareApi.accessShare(shareCode).then((res) => {
      setNeedCode(res.data.needExtractCode)
      setShareInfo(res.data.shareInfo)
      if (!res.data.needExtractCode) setVerified(true)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [shareCode])

  const handleVerify = async () => {
    try {
      const res = await shareApi.verifyExtractCode(shareCode!, extractCode)
      setFile(res.data.file)
      setVerified(true)
    } catch {
      message.error('提取码错误')
    }
  }

  const handleDownload = async () => {
    if (!file) return
    try {
      message.loading({ content: '准备下载...', key: 'dl' })
      const response = await fetch(shareApi.getShareDownloadUrl(shareCode!, file.id))
      if (!response.ok) throw new Error('下载失败')
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = blobUrl
      a.download = file.name
      a.click()
      URL.revokeObjectURL(blobUrl)
      message.success({ content: '下载成功', key: 'dl' })
    } catch {
      message.error({ content: '下载失败', key: 'dl' })
    }
  }

  if (loading) return null

  return (
    <div className={styles.container}>
      {/* Aurora */}
      <div className={styles.aurora}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
      </div>
      <div className={styles.noise} />

      <div className={styles.card}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.logoMark}>
            <CloudOutlined style={{ fontSize: 22, color: 'var(--text-secondary)' }} />
          </div>
          <div className={styles.title}>ZiLDisk 分享</div>
          {shareInfo && (
            <div className={styles.meta}>
              <span>来自 <strong style={{ color: 'var(--text-primary)' }}>{shareInfo.sharer}</strong></span>
              <span style={{ color: 'var(--text-tertiary)', margin: '0 6px' }}>·</span>
              <span>
                {shareInfo.expireAt
                  ? `有效至 ${dayjs(shareInfo.expireAt).format('YYYY-MM-DD')}`
                  : '永久有效'}
              </span>
            </div>
          )}
        </div>

        {/* Extract code */}
        {needCode && !verified ? (
          <div className={styles.extractSection}>
            <div className={styles.lockIcon}>
              <LockOutlined style={{ fontSize: 20, color: 'var(--text-secondary)' }} />
            </div>
            <Typography.Text style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
              此分享需要提取码
            </Typography.Text>
            <Space style={{ marginTop: 16 }}>
              <Input
                value={extractCode}
                onChange={(e) => setExtractCode(e.target.value)}
                placeholder="4位提取码"
                maxLength={4}
                style={{ width: 140, textAlign: 'center', fontSize: 18, letterSpacing: '0.3em', fontWeight: 600 }}
                onPressEnter={handleVerify}
              />
              <Button type="primary" onClick={handleVerify}>提取</Button>
            </Space>
          </div>
        ) : (
          <div className={styles.fileSection}>
            {file ? (
              <div className={styles.fileCard}>
                <div className={styles.fileIcon}>
                  <FileIcon type={file.type} extension={file.extension} size={36} />
                </div>
                <div className={styles.fileInfo}>
                  <div className={styles.fileName}>{file.name}</div>
                  <div className={styles.fileSize}>
                    {file.type === 'folder' ? '文件夹' : formatSize(file.size)}
                  </div>
                </div>
                {shareInfo?.permission === 'download' && (
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                  >
                    下载
                  </Button>
                )}
              </div>
            ) : (
              <Empty description="加载文件信息中..." />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
