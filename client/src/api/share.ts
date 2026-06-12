import request from './request'

export const shareApi = {
  createShare: (data: {
    fileId: number
    withExtractCode: boolean
    permission: 'view' | 'download'
    expireDays?: number
  }) => request.post<any, { success: boolean; data: any }>('/shares', data),

  getMyShares: () => request.get<any, { success: boolean; data: any[] }>('/shares'),

  cancelShare: (id: number) => request.delete(`/shares/${id}`),

  accessShare: (shareCode: string) =>
    request.get<any, { success: boolean; data: any }>(`/s/${shareCode}`),

  verifyExtractCode: (shareCode: string, extractCode: string) =>
    request.post<any, { success: boolean; data: any }>(`/s/${shareCode}/verify`, { extractCode }),

  getShareDownloadUrl: (shareCode: string, fileId: number) =>
    `/api/s/${shareCode}/download/${fileId}`,
}
