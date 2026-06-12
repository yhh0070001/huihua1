import { getFileIcon } from '@/utils/fileHelper'

interface FileIconProps {
  type: 'folder' | 'file'
  extension?: string
  size?: number
}

export default function FileIcon({ type, extension, size = 20 }: FileIconProps) {
  const icon = getFileIcon(type, extension)
  return <span style={{ fontSize: size }}>{icon}</span>
}
