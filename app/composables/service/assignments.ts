import type { AssignmentRecord } from '~~/shared/types/assignment-record'

export const assignmentApi = {
  list: (filters: { eval_id?: number | string, evaluator_id?: number | string, evaluatee_id?: number | string } = {}) =>
    api.get<AssignmentRecord[]>('/assignments', filters),
  create: (body: any) => api.post('/assignments', body),
  update: (id: number | string, body: any) => api.put(`/assignments/${id}`, body),
  remove: (id: number | string) => api.delete(`/assignments/${id}`),
}
