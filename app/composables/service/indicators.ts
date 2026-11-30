import type { Indicator } from '~~/shared/types/indicator'
import type { Level } from '~~/shared/types/level'

export const indicatorApi = {
  list: (evalId: number | string) => api.get<Indicator[]>(`/indicators/${evalId}`),
  levels: (indicatorId: number | string) => api.get<Level[]>(`/indicators/levels/${indicatorId}`),
  create: (body: any) => api.post('/indicators/create-indicators', body),
  update: (id: number | string, body: any) => api.put(`/indicators/edit-indicator/${id}`, body),
  remove: (id: number | string) => api.delete(`/indicators/delete-indicator/${id}`),
}
