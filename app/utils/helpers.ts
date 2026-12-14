export const roleText = { admin: 'ผู้ดูแลระบบ', evaluator: 'กรรมการผู้ประเมิน', evaluatee: 'ผู้รับการประเมิน' }

export function homePath(role) {
  if (role === 'evaluator') return '/evaluator'
  if (role === 'evaluatee') return '/evaluatee'
  return '/admin'
}

export function personName(row, who) {
  return row[who + '_fname'] + ' ' + row[who + '_lname']
}

export function dateText(value) {
  return new Date(value).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function dateInput(value) {
  const d = new Date(value)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export function scoreOf(row, who) {
  if (row.type === 'score') return row[who + '_score']
  return row[who + '_bool']
}

export function totalPercent(rows, who) {
  let total = 0
  let got = 0
  for (const r of rows) {
    total += Number(r.weight)
    const s = scoreOf(r, who)
    if (r.type === 'score' && s) got += s / 4 * r.weight
    if (r.type === 'boolean' && s === 'มี') got += Number(r.weight)
  }
  return total ? Math.round(got / total * 100) : 0
}

export function statusText(s) {
  if (s === 'completed') return 'ยืนยันผลแล้ว'
  if (s === 'in_progress') return 'บันทึกร่าง'
  return 'ยังไม่ประเมิน'
}

export function statusClass(s) {
  if (s === 'completed') return 'badge-green'
  if (s === 'in_progress') return 'badge-primary'
  return 'badge-gray'
}

export function fileLink(ev) {
  if (!ev) return ''
  return ev.file_url || '/uploads/' + ev.file_path
}

export function selfStatusText(s) {
  if (s === 'completed') return 'สำเร็จ'
  if (s === 'in_progress') return 'กำลังดำเนินการ'
  return 'ยังไม่ประเมิน'
}

export function steps(row) {
  return [
    { short: 'คะแนน', label: 'ให้คะแนนตนเอง', done: scoreOf(row, 'self') != null },
    { short: 'หลักฐาน', label: 'แนบหลักฐาน', done: !!row.evidence },
    { short: 'รายละเอียด', label: 'เพิ่มรายละเอียด', done: row.details.length > 0 },
  ]
}

export function rowMenu(edit, remove, reset) {
  const items = [{ label: 'แก้ไข', icon: 'i-lucide-pencil', onSelect: edit }]
  if (reset) items.push({ label: 'รีเซ็ตรหัสผ่าน', icon: 'i-lucide-key-round', onSelect: reset })
  items.push({ label: 'ลบ', icon: 'i-lucide-trash-2', color: 'error', onSelect: remove })
  return items
}
