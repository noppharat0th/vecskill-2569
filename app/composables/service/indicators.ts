import type { Indicator } from '~~/shared/types/indicator'
import type { Level } from '~~/shared/types/level'

export const indicatorApi = {
  list: (evalId: number | string) => api.get<Indicator[]>(`/evaluations/${evalId}/indicators`),
  levels: (indicId: number | string) => api.get<Level[]>(`/indicators/${indicId}/levels`),
  create: (body: any) => api.post('/indicators', body),
  update: (id: number | string, body: any) => api.put(`/indicators/${id}`, body),
  remove: (id: number | string) => api.delete(`/indicators/${id}`),

  // หลักฐาน
  evidence: (indicId: number | string, userId?: number | string) =>
    api.get(`/indicators/${indicId}/evidence`, userId ? { user_id: userId } : undefined),
  saveEvidenceUrl: (indicId: number | string, file_url: string) =>
    api.post(`/indicators/${indicId}/evidence`, { file_url }),
  saveEvidenceFile: (indicId: number | string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/indicators/${indicId}/evidence`, form)
  },
  removeEvidence: (indicId: number | string) => api.delete(`/indicators/${indicId}/evidence`),
}
