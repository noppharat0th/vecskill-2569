// assessment
export interface Assessment {
  id: number
  indic_id: number
  assign_id: number
  role: 'self' | 'committee'
  score?: number | null
  bool_score?: 'มี' | 'ไม่มี' | null
  status: 'in_progress' | 'completed'
}
