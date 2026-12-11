// การประเมินของแต่ละ assignment (ใช้ได้ทั้งผู้รับการประเมิน และกรรมการ)
export const assessmentApi = {
  // GET /api/assignments/:assign_id/assessments -> { assignment, indicators[] }
  detail: (assignId: number | string) => api.get<{ assignment: any, indicators: any[] }>(`/assignments/${assignId}/assessments`),
  // POST /api/assignments/:assign_id/assessments -> ให้คะแนน (self หรือ committee ตามผู้ที่ login)
  giveScore: (assignId: number | string, body: { indic_id: number | string, score?: number, hashIt?: 'มี' | 'ไม่มี' }) =>
    api.post(`/assignments/${assignId}/assessments`, body),
}
