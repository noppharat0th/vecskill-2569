// Mock data ฝั่ง frontend สำหรับทดสอบหน้า Evaluator (ไม่ยิง API / ไม่แตะ DB)
// เปิด/ปิด: เปลี่ยนค่า MOCK_EVALUATOR เป็น true / false
export const MOCK_EVALUATOR = false

const levels = (indic_id: number) => [
  'ปฏิบัติได้ต่ำกว่าระดับการปฏิบัติที่คาดหวังมาก',
  'ปฏิบัติได้ต่ำกว่าระดับการปฏิบัติที่คาดหวัง',
  'ปฏิบัติได้ตามระดับการปฏิบัติที่คาดหวัง',
  'ปฏิบัติได้สูงกว่าระดับการปฏิบัติที่คาดหวัง',
].map((description, i) => ({ id: indic_id * 10 + i, indic_id, level: i + 1, description }))

const indicators = [
  { id: 1, eval_id: 1, name: 'การวางแผนการสอน', description: 'มีแผนการสอนครบถ้วนและเป็นปัจจุบัน', weight: 25, type: 'score', type_file: 'url' },
  { id: 2, eval_id: 1, name: 'สื่อการสอน', description: 'จัดทำสื่อการสอนประกอบทุกหน่วย', weight: 20, type: 'score', type_file: 'file' },
  { id: 3, eval_id: 1, name: 'ผลสัมฤทธิ์ผู้เรียน', description: 'ผู้เรียนผ่านเกณฑ์ตามเป้าหมาย', weight: 30, type: 'score', type_file: 'url' },
  { id: 4, eval_id: 1, name: 'การเข้าร่วมอบรม', description: 'เข้าร่วมอบรมพัฒนาวิชาชีพอย่างน้อย 2 ครั้ง/ปี', weight: 15, type: 'boolean', type_file: 'url' },
  { id: 5, eval_id: 1, name: 'การส่งรายงานตรงเวลา', description: 'ส่งรายงานผลการสอนตามกำหนด', weight: 10, type: 'boolean', type_file: 'file' },
]

const assignments: any[] = [
  { id: 101, eval_id: 1, evaluation_title: '[MOCK] ประเมินทักษะครู 2569', evaluator_id: 1, evaluatee_id: 11, evaluatee_fname: 'สุดา', evaluatee_lname: 'รักษา', evaluatee_username: 'suda', position: 'ประธาน', self_status: 'completed', com_status: 'in_progress' },
  { id: 102, eval_id: 1, evaluation_title: '[MOCK] ประเมินทักษะครู 2569', evaluator_id: 1, evaluatee_id: 12, evaluatee_fname: 'วิชัย', evaluatee_lname: 'มั่นคง', evaluatee_username: 'wichai', position: 'กรรมการ', self_status: 'completed', com_status: null },
  { id: 103, eval_id: 1, evaluation_title: '[MOCK] ประเมินทักษะครู 2569', evaluator_id: 1, evaluatee_id: 13, evaluatee_fname: 'นภา', evaluatee_lname: 'แสงทอง', evaluatee_username: 'napa', position: 'กรรมการ', self_status: null, com_status: null },
]

// คะแนนต่อ assignment: key = indic_id
type Score = { self_score?: number | null, self_bool?: string | null, com_score?: number | null, com_bool?: string | null, evidence?: any }
const scores: Record<number, Record<number, Score>> = {
  101: {
    1: { self_score: 3, com_score: 3, evidence: { file_url: 'https://example.com/lesson-plan.pdf' } },
    2: { self_score: 4, com_score: 3, evidence: { file_path: 'materials.pdf' } },
    3: { self_score: 3, evidence: { file_url: 'https://example.com/results' } },
    4: { self_bool: 'มี', evidence: { file_url: 'https://example.com/cert' } },
    5: { self_bool: 'มี' },
  },
  102: {
    1: { self_score: 2, evidence: { file_url: 'https://example.com/plan-wichai.pdf' } },
    4: { self_bool: 'ไม่มี' },
  },
  103: {},
}

const reviews: Record<number, any> = {}
const submitted: Record<number, boolean> = {}

const delay = <T>(v: T) => new Promise<T>(r => setTimeout(() => r(structuredClone(v)), 200))

export const mockEvaluator = {
  list: () => delay(assignments),

  detail: (assignId: number | string) => {
    const s = scores[Number(assignId)] ?? {}
    const rows = indicators.map(i => ({
      ...i,
      levels: i.type === 'score' ? levels(i.id) : [],
      self_score: null, self_bool: null, com_score: null, com_bool: null, evidence: null, details: [],
      ...s[i.id],
    }))
    return delay({ assignment: assignments.find(a => a.id === Number(assignId)), indicators: rows, review: reviews[Number(assignId)] ?? null, submitted: !!submitted[Number(assignId)], reviews: [] })
  },

  giveScore: (assignId: number | string, body: { indic_id: number | string, score?: number, hashIt?: string }) => {
    const s = (scores[Number(assignId)] ??= {})
    const row = (s[Number(body.indic_id)] ??= {})
    if (body.score !== undefined) row.com_score = body.score
    if (body.hashIt !== undefined) row.com_bool = body.hashIt
    const a = assignments.find(x => x.id === Number(assignId))
    if (a) a.com_status = 'in_progress'
    return delay('กรอกคะแนนสำเร็จ!')
  },

  saveReview: (assignId: number | string, body: any) => {
    reviews[Number(assignId)] = { ...reviews[Number(assignId)], ...body }
    return delay('บันทึกร่างความคิดเห็นสำเร็จ')
  },

  submit: (assignId: number | string) => {
    submitted[Number(assignId)] = true
    const a = assignments.find(x => x.id === Number(assignId))
    if (a) a.com_status = 'completed'
    return delay('ยืนยันและส่งผลการประเมินสำเร็จ')
  },
}
