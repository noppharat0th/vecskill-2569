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
