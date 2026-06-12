export const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`
}

export const getFileIcon = (type: string, extension?: string): string => {
  if (type === 'folder') return '📁'
  const ext = extension?.toLowerCase() || ''
  if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'].includes(ext)) return '🖼️'
  if (['.mp4', '.webm', '.avi', '.mov', '.mkv'].includes(ext)) return '🎬'
  if (['.mp3', '.wav', '.ogg', '.flac', '.aac'].includes(ext)) return '🎵'
  if (['.pdf'].includes(ext)) return '📕'
  if (['.doc', '.docx'].includes(ext)) return '📝'
  if (['.xls', '.xlsx'].includes(ext)) return '📊'
  if (['.ppt', '.pptx'].includes(ext)) return '📋'
  if (['.zip', '.rar', '.7z', '.tar', '.gz'].includes(ext)) return '🗜️'
  if (['.js', '.ts', '.py', '.java', '.go', '.rs', '.cpp', '.c'].includes(ext)) return '💻'
  return '📄'
}

export const getFileType = (extension?: string): string => {
  const ext = extension?.toLowerCase() || ''
  if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'].includes(ext)) return 'image'
  if (['.mp4', '.webm', '.avi', '.mov'].includes(ext)) return 'video'
  if (['.mp3', '.wav', '.ogg', '.flac'].includes(ext)) return 'audio'
  if (['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt'].includes(ext)) return 'document'
  return 'other'
}
