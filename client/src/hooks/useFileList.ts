import { useCallback, useEffect } from 'react'
import { fileApi } from '@/api/file'
import { useFileStore } from '@/store/useFileStore'
import { message } from 'antd'

export const useFileList = () => {
  const { setFiles, currentPath, sortBy, sortOrder, getCurrentParentId } = useFileStore()

  const loadFiles = useCallback(async (keyword?: string, type?: string) => {
    try {
      const parentId = getCurrentParentId()
      const res = await fileApi.getFiles({
        parentId: parentId || undefined,
        sort: sortBy,
        order: sortOrder,
        keyword,
        type,
      })
      setFiles(res.data)
    } catch {
      message.error('加载文件列表失败')
    }
  }, [getCurrentParentId, setFiles, sortBy, sortOrder])

  useEffect(() => {
    loadFiles()
  }, [currentPath, sortBy, sortOrder])

  return { loadFiles }
}
