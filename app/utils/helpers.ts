export const errMsg = (e: any, fallback = 'Something went wrong.') =>
  e?.data?.message || e?.message || fallback

export const homePath = (role?: string) =>
  role === 'evaluator' ? '/evaluator' : role === 'evaluatee' ? '/evaluatee' : '/admin'

export const fullName = (fname?: string, lname?: string, fallback = '') =>
  [fname, lname].filter(Boolean).join(' ') || fallback

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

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
export const indicatorPoints = (row: any, who: 'self' | 'com') => {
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

export const scoreText = (row: any, who: 'self' | 'com') =>
  (row.type === 'score' ? row[`${who}_score`] : row[`${who}_bool`]) ?? '—'

export const statusLabel = (s?: string | null) =>
  s === 'completed' ? 'Completed' : s === 'in_progress' ? 'In progress' : 'Not started'

export const statusBadge = (s?: string | null) =>
  s === 'completed' ? 'badge-green' : s === 'in_progress' ? 'badge-blue' : 'badge-gray'

export const evidenceLink = (ev: any) => ev?.file_url || (ev?.file_path ? `/uploads/${ev.file_path}` : '')
