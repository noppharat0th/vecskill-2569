import type { User } from '~~/shared/types/user'

export const userApi = {
  list: () => api.get<User[]>('/users'),
  create: (body: any) => api.post('/users', body),
  update: (id: number, body: any) => api.put(`/users/${id}`, body),
  remove: (id: number) => api.delete(`/users/${id}`),
  resetPassword: (id: number) => api.put('/auth/reset-password', { id }),
  setPassword: (body: { newPassword: string, confirmPassword: string }) => api.put('/auth/set-password', body),
}
