import request from './request'

export const userApi = {
  getProfile: () => request.get<any, { success: boolean; data: any }>('/user/profile'),

  updateProfile: (data: { nickname?: string; email?: string }) =>
    request.put('/user/profile', data),

  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    request.put('/user/password', data),

  uploadAvatar: (formData: FormData) =>
    request.post<any, { success: boolean; data: { avatarUrl: string } }>('/user/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getStorage: () =>
    request.get<any, { success: boolean; data: { used: number; limit: number; percentage: number } }>(
      '/user/storage',
    ),
}
