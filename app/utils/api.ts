// HTTP helper + API ของทุก resource (รวมไว้ไฟล์เดียว)
import type { User } from '~~/shared/types/user'
import type { Evaluation } from '~~/shared/types/evaluation'
import type { Indicator } from '~~/shared/types/indicator'
import type { Level } from '~~/shared/types/level'

type Id = number | string

async function request<T = any>(method: string, url: string, options: Record<string, any> = {}): Promise<T> {
  const fetcher = import.meta.server ? useRequestFetch() : $fetch
  const res = await fetcher<{ data: T }>(`/api${url}`, { method: method as any, ...options })
  return res.data
}

export const api = {
  get: <T = any>(url: string, params?: Record<string, any>) => request<T>('GET', url, { params }),
  post: <T = any>(url: string, body?: any) => request<T>('POST', url, { body }),
  put: <T = any>(url: string, body?: any) => request<T>('PUT', url, { body }),
  delete: <T = any>(url: string) => request<T>('DELETE', url),
}

export const userApi = {
  list: () => api.get<User[]>('/users'),
  create: (body: any) => api.post('/users', body),
  update: (id: Id, body: any) => api.put(`/users/${id}`, body),
  remove: (id: Id) => api.delete(`/users/${id}`),
  resetPassword: (id: Id) => api.put('/auth/reset-password', { id }),
  setPassword: (body: { newPassword: string, confirmPassword: string }) => api.put('/auth/set-password', body),
}

export const evaluationApi = {
  list: () => api.get<Evaluation[]>('/evaluations'),
  create: (body: any) => api.post('/evaluations', body),
  update: (id: Id, body: any) => api.put(`/evaluations/${id}`, body),
  remove: (id: Id) => api.delete(`/evaluations/${id}`),
}

export const indicatorApi = {
  list: (evalId: Id) => api.get<Indicator[]>(`/evaluations/${evalId}/indicators`),
  levels: (indicId: Id) => api.get<Level[]>(`/indicators/${indicId}/levels`),
  create: (body: any) => api.post('/indicators', body),
  update: (id: Id, body: any) => api.put(`/indicators/${id}`, body),
  remove: (id: Id) => api.delete(`/indicators/${id}`),
  saveEvidenceUrl: (indicId: Id, file_url: string) => api.post(`/indicators/${indicId}/evidence`, { file_url }),
  saveEvidenceFile: (indicId: Id, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/indicators/${indicId}/evidence`, form)
  },
  removeEvidence: (indicId: Id) => api.delete(`/indicators/${indicId}/evidence`),
}

export const assignmentApi = {
  list: (filters: { eval_id?: Id, evaluator_id?: Id, evaluatee_id?: Id } = {}) => api.get<any[]>('/assignments', filters),
  create: (body: any) => api.post('/assignments', body),
  update: (id: Id, body: any) => api.put(`/assignments/${id}`, body),
  remove: (id: Id) => api.delete(`/assignments/${id}`),
}

// การประเมินของแต่ละ assignment
export const assessmentApi = {
  detail: (assignId: Id) => api.get(`/assignments/${assignId}/assessments`),
  giveScore: (assignId: Id, body: { indic_id: Id, score?: number, hashIt?: string }) => api.post(`/assignments/${assignId}/assessments`, body),
  addDetail: (assignId: Id, indic_id: Id, detail: string) => api.post(`/assignments/${assignId}/details`, { indic_id, detail }),
  removeDetail: (assignId: Id, detailId: Id) => api.delete(`/assignments/${assignId}/details/${detailId}`),
  saveReview: (assignId: Id, body: { comment?: string, sign_file?: string }) => api.put(`/assignments/${assignId}/review`, body),
  submit: (assignId: Id) => api.post(`/assignments/${assignId}/submit`),
}
