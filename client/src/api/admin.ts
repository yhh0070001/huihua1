import request from './request'

export const adminApi = {
  getUsers: (params: { page?: number; limit?: number; keyword?: string; role?: string }) =>
    request.get<any, { success: boolean; data: any }>('/admin/users', { params }),

  updateStatus: (id: number, status: 'active' | 'banned') =>
    request.put(`/admin/users/${id}/status`, { status }),

  updateQuota: (id: number, storageLimit: number) =>
    request.put(`/admin/users/${id}/quota`, { storageLimit }),

  resetPassword: (id: number) =>
    request.post<any, { success: boolean; data: { newPassword: string } }>(
      `/admin/users/${id}/reset-password`,
    ),

  getStats: () => request.get<any, { success: boolean; data: any }>('/admin/stats'),
}
