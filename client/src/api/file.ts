import request from './request'

export interface FileItem {
  id: number
  userId: number
  parentId?: number
  name: string
  type: 'folder' | 'file'
  extension?: string
  size: number
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

export const fileApi = {
  getFiles: (params: {
    parentId?: number
    sort?: string
    order?: 'ASC' | 'DESC'
    keyword?: string
    type?: string
  }) => request.get<any, { success: boolean; data: FileItem[] }>('/files', { params }),

  createFolder: (data: { name: string; parentId?: number }) =>
    request.post('/files/folder', data),

  checkUpload: (data: { fileHash: string; fileSize: number; fileName: string; parentId?: number }) =>
    request.post<any, { success: boolean; data: any }>('/files/upload/check', data),

  uploadChunk: (formData: FormData) =>
    request.post('/files/upload/chunk', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  mergeChunks: (data: {
    uploadId: string
    fileName: string
    fileHash: string
    mimeType: string
    parentId?: number
  }) => request.post('/files/upload/merge', data),

  uploadSmall: (formData: FormData) =>
    request.post<any, { success: boolean; data: FileItem }>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getDownloadUrl: (id: number) => `/api/files/${id}/download`,

  rename: (id: number, name: string) => request.put(`/files/${id}/rename`, { name }),

  move: (fileIds: number[], targetParentId?: number) =>
    request.put('/files/move', { fileIds, targetParentId }),

  copy: (fileIds: number[], targetParentId?: number) =>
    request.put('/files/copy', { fileIds, targetParentId }),

  delete: (fileIds: number[]) => request.delete('/files', { data: { fileIds } }),

  getPreview: (id: number) =>
    request.get<any, { success: boolean; data: { file: FileItem; previewType: string } }>(
      `/files/${id}/preview`,
    ),
}
