import { Modal } from 'antd'
import type { FileItem } from '@/api/file'

interface FilePreviewProps {
  file: FileItem | null
  previewType: string
  onClose: () => void
}

export default function FilePreview({ file, previewType, onClose }: FilePreviewProps) {
  if (!file) return null

  const renderContent = () => {
    switch (previewType) {
      case 'image':
        return (
          <img
            src={`/api/files/${file.id}/download`}
            alt={file.name}
            style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }}
          />
        )
      case 'video':
        return (
          <video controls style={{ maxWidth: '100%', maxHeight: '70vh' }}>
            <source src={`/api/files/${file.id}/download`} />
          </video>
        )
      case 'audio':
        return (
          <audio controls style={{ width: '100%' }}>
            <source src={`/api/files/${file.id}/download`} />
          </audio>
        )
      case 'pdf':
        return (
          <iframe
            src={`/api/files/${file.id}/download`}
            style={{ width: '100%', height: '70vh', border: 'none' }}
          />
        )
      default:
        return <div style={{ textAlign: 'center', padding: 40 }}>暂不支持预览此文件类型</div>
    }
  }

  return (
    <Modal
      open={!!file}
      title={file.name}
      onCancel={onClose}
      footer={null}
      width={900}
      centered
    >
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        {renderContent()}
      </div>
    </Modal>
  )
}
