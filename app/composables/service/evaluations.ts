import type { Evaluation } from '~~/shared/types/evaluation'

export const evaluationApi = {
  list: () => api.get<Evaluation[]>('/evaluations/get-evaluation'),
  create: (body: any) => api.post('/evaluations/create-evaluation', body),
  update: (id: number | string, body: any) => api.put(`/evaluations/edit-evaluation/${id}`, body),
  remove: (id: number | string) => api.delete(`/evaluations/delete-evaluation/${id}`),
}
