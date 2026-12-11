export const errMsg = (e: any, fallback = 'เกิดข้อผิดพลาด') =>
  e?.data?.message || e?.message || fallback

// ชื่อบทบาทภาษาไทย
export const roleText: Record<string, string> = { admin: 'ผู้ดูแลระบบ', evaluator: 'กรรมการผู้ประเมิน', evaluatee: 'ผู้รับการประเมิน' }

export const homePath = (role?: string) =>
  role === 'evaluator' ? '/evaluator' : role === 'evaluatee' ? '/evaluatee' : '/admin'

export const fullName = (fname?: string, lname?: string, fallback = '') =>
  [fname, lname].filter(Boolean).join(' ') || fallback

// ชื่อผู้ประเมิน/ผู้รับการประเมินจากแถว assignment: personName(row, 'evaluator')
export const personName = (row: any, who: 'evaluator' | 'evaluatee') =>
  fullName(row?.[`${who}_fname`], row?.[`${who}_lname`], row?.[`${who}_username`])

const dateFormat = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })

const toDate = (value: any) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export const dateLabel = (value: any) => {
  const date = toDate(value)
  return date ? dateFormat.format(date) : value
}

export const dateInput = (value: any) => {
  const date = toDate(value)
  if (!date) return String(value ?? '').slice(0, 10)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

// คะแนนของตัวชี้วัด 1 ข้อ (score 1-4 เทียบกับน้ำหนัก, boolean มี = เต็มน้ำหนัก) ใช้แสดงผลเท่านั้น
// เปอร์เซ็นต์ คะแนนรวมแบบถ่วงน้ำหนัก
const indicatorPoints = (row: any, who: 'self' | 'com') => {
  if (row.type === 'score') {
    const s = row[`${who}_score`]
    return s ? (Number(s) / 4) * Number(row.weight) : 0
  }
  return row[`${who}_bool`] === 'มี' ? Number(row.weight) : 0
}

export const totalPercent = (rows: any[], who: 'self' | 'com') => {
  const weight = rows.reduce((sum, r) => sum + Number(r.weight || 0), 0)
  if (!weight) return 0
  return Math.round((rows.reduce((sum, r) => sum + indicatorPoints(r, who), 0) / weight) * 100)
}

// คะแนนของตัวชี้วัดสำหรับแสดงผล
export const scoreValue = (row: any, who: 'self' | 'com') => row.type === 'score' ? row[`${who}_score`] : row[`${who}_bool`]
export const scoreText = (row: any, who: 'self' | 'com') => scoreValue(row, who) ?? 'ยังไม่ประเมิน'

// สถานะการประเมินตนเอง
export const statusLabel = (s?: string | null) =>
  s === 'completed' ? 'ครบแล้ว' : s === 'in_progress' ? 'กำลังดำเนินการ' : 'ยังไม่เริ่ม'

// สถานะของกรรมการ: ยังไม่ประเมิน / บันทึกร่าง / ยืนยันส่งผลแล้ว (5.1.11)
export const comStatusLabel = (s?: string | null) =>
  s === 'completed' ? 'ยืนยันผลแล้ว' : s === 'in_progress' ? 'บันทึกร่าง' : 'ยังไม่เริ่ม'

export const statusBadge = (s?: string | null) =>
  s === 'completed' ? 'badge-green' : s === 'in_progress' ? 'badge-blue' : 'badge-gray'

export const evidenceLink = (ev: any) => ev?.file_url || (ev?.file_path ? `/uploads/${ev.file_path}` : '')
export const evidenceName = (ev: any) => ev?.file_url || ev?.file_path || 'ไม่มีหลักฐาน'

// เมนู ... ของแต่ละแถวในตาราง
export const rowMenu = (a: { edit?: () => any, reset?: () => any, remove?: () => any }) => [
  a.edit && { label: 'แก้ไข', icon: 'i-lucide-pencil', onSelect: a.edit },
  a.reset && { label: 'รีเซ็ตรหัสผ่าน', icon: 'i-lucide-key-round', onSelect: a.reset },
  a.remove && { label: 'ลบ', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: a.remove },
].filter(Boolean) as any[]

// ขั้นตอนของตัวชี้วัด 1 ข้อ ฝั่งผู้รับการประเมิน (ใช้แสดงความคืบหน้า 5.2.7)
export const indicatorSteps = (row: any) => [
  { short: 'คะแนน', label: 'ให้คะแนนตนเอง', done: scoreValue(row, 'self') != null },
  { short: 'หลักฐาน', label: 'แนบหลักฐาน', done: !!row.evidence },
  { short: 'รายละเอียด', label: 'เพิ่มรายละเอียด', done: row.details?.length > 0 },
]

