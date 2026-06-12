import { useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { fileApi } from '@/api/file'
import { useUploadStore } from '@/store/useUploadStore'
import { calculateMD5 } from '@/utils/fileHash'
import { useFileStore } from '@/store/useFileStore'

const CHUNK_SIZE = 2 * 1024 * 1024 // 2MB
const SMALL_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const MAX_CONCURRENT = 3

export const useUpload = (onSuccess?: () => void) => {
  const { addTask, updateTask } = useUploadStore()
  const { getCurrentParentId } = useFileStore()

  const uploadFile = useCallback(async (file: File) => {
    const taskId = uuidv4()
    const parentId = getCurrentParentId() || undefined

    addTask({
      id: taskId,
      name: file.name,
      size: file.size,
      progress: 0,
      status: 'hashing',
    })

    try {
      // Calculate MD5
      const fileHash = await calculateMD5(file, (p) => {
        if (p < 90) updateTask(taskId, { progress: Math.round(p * 0.1) })
      })

      // Check for instant upload
      const checkRes = await fileApi.checkUpload({
        fileHash,
        fileSize: file.size,
        fileName: file.name,
        parentId,
      })

      if (!checkRes.data.needUpload) {
        updateTask(taskId, { progress: 100, status: 'instant' })
        onSuccess?.()
        return
      }

      updateTask(taskId, { status: 'uploading', progress: 10 })

      if (file.size <= SMALL_FILE_SIZE) {
        // Small file upload
        const formData = new FormData()
        formData.append('file', file)
        formData.append('fileHash', fileHash)
        if (parentId) formData.append('parentId', String(parentId))
        await fileApi.uploadSmall(formData)
        updateTask(taskId, { progress: 100, status: 'success' })
      } else {
        // Chunked upload
        const { uploadId, uploadedChunks = [] } = checkRes.data
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE)
        const pendingChunks = Array.from({ length: totalChunks }, (_, i) => i).filter(
          (i) => !uploadedChunks.includes(i),
        )

        let uploadedCount = uploadedChunks.length

        // Upload with concurrency control
        const uploadChunk = async (chunkIndex: number) => {
          const start = chunkIndex * CHUNK_SIZE
          const end = Math.min(start + CHUNK_SIZE, file.size)
          const chunk = file.slice(start, end)

          const formData = new FormData()
          formData.append('chunk', chunk)
          formData.append('uploadId', uploadId)
          formData.append('chunkIndex', String(chunkIndex))
          formData.append('totalChunks', String(totalChunks))
          formData.append('fileHash', fileHash)
          formData.append('fileName', file.name)
          formData.append('fileSize', String(file.size))
          formData.append('chunkSize', String(chunk.size))

          await fileApi.uploadChunk(formData)
          uploadedCount++
          updateTask(taskId, {
            progress: 10 + Math.round((uploadedCount / totalChunks) * 85),
          })
        }

        // Process chunks with concurrency limit
        const queue = [...pendingChunks]
        const workers: Promise<void>[] = []

        const runWorker = async () => {
          while (queue.length > 0) {
            const chunkIndex = queue.shift()!
            await uploadChunk(chunkIndex)
          }
        }

        for (let i = 0; i < Math.min(MAX_CONCURRENT, pendingChunks.length); i++) {
          workers.push(runWorker())
        }
        await Promise.all(workers)

        // Merge chunks
        await fileApi.mergeChunks({
          uploadId,
          fileName: file.name,
          fileHash,
          mimeType: file.type || 'application/octet-stream',
          parentId,
        })

        updateTask(taskId, { progress: 100, status: 'success' })
      }

      onSuccess?.()
    } catch (err: any) {
      updateTask(taskId, { status: 'error', error: err?.message || '上传失败' })
    }
  }, [addTask, updateTask, getCurrentParentId, onSuccess])

  const uploadFiles = useCallback((files: File[]) => {
    files.forEach((file) => uploadFile(file))
  }, [uploadFile])

  return { uploadFiles }
}
