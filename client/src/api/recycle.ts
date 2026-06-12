import request from './request'
import type { FileItem } from './file'

export const recycleApi = {
  getDeletedFiles: () =>
    request.get<any, { success: boolean; data: FileItem[] }>('/recycle'),

  restore: (fileIds: number[]) => request.post('/recycle/restore', { fileIds }),

  permanentDelete: (fileIds: number[]) =>
    request.delete('/recycle', { data: { fileIds } }),

  clearAll: () => request.delete('/recycle/clear'),
}
