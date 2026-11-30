import type { AssignmentRecord } from '~~/shared/types/assignment-record'

export const assignmentApi = {
  list: (filters: { eval_id?: number, evaluator_id?: number, evaluatee_id?: number } = {}) =>
    api.get<AssignmentRecord[]>('/assignments/get-assignments', filters),
  create: (body: any) => api.post('/assignments/create-assignment', body),
  update: (id: number | string, body: any) => api.put(`/assignments/edit-assignment/${id}`, body),
  remove: (id: number | string) => api.delete(`/assignments/delete-assignment/${id}`),
}
