import type { Evaluation } from '~~/shared/types/evaluation'
import type { Indicator } from '~~/shared/types/indicator'

export const evaluationApi = {
  list: () => api.get<Evaluation[]>('/evaluations'),
  get: (id: number | string) => api.get<Evaluation>(`/evaluations/${id}`),
  indicators: (id: number | string) => api.get<Indicator[]>(`/evaluations/${id}/indicators`),
  create: (body: any) => api.post('/evaluations', body),
  update: (id: number | string, body: any) => api.put(`/evaluations/${id}`, body),
  remove: (id: number | string) => api.delete(`/evaluations/${id}`),
}
