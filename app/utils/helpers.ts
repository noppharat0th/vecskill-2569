// ดึงข้อความ error จาก API (หรือจาก throw new Error('...'))
export const errMsg = (e: any, fallback = 'Something went wrong.') =>
  e?.data?.message || e?.message || fallback

// หน้าแรกของแต่ละ role
export const homePath = (role?: string) =>
  role === 'evaluator' ? '/evaluator' : role === 'evaluatee' ? '/evaluatee' : '/admin'

// ต่อชื่อ-นามสกุล ถ้าว่างใช้ fallback (เช่น username)
export const fullName = (fname?: string, lname?: string, fallback = '') =>
  [fname, lname].filter(Boolean).join(' ') || fallback

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const toDate = (value: any) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

// วันที่สำหรับแสดงผล เช่น 5 Jan 2026
export const dateLabel = (value: any) => {
  const date = toDate(value)
  return date ? dateFormat.format(date) : value
}

// วันที่สำหรับ <input type="date"> (YYYY-MM-DD ตามเวลาเครื่อง)
export const dateInput = (value: any) => {
  const date = toDate(value)
  if (!date) return String(value ?? '').slice(0, 10)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}
