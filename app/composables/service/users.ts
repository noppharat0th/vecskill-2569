import type { User } from '~~/shared/types/user'

export const userApi = {
  list: () => api.get<User[]>('/users/get-users'),
  create: (body: any) => api.post('/users/create-user', body),
  update: (id: number, body: any) => api.put(`/users/update-user/${id}`, body),
  remove: (id: number) => api.delete(`/users/delete-user/${id}`),
  resetPassword: (id: number) => api.put('/auth/reset-password', { id }),  // รีเซ็ตเป็น 1234
  setPassword: (body: { newPassword: string, confirmPassword: string }) => api.put('/auth/set-password', body),
}
