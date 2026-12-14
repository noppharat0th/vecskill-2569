import type { H3Event } from 'h3'
import type { AssignmentRow, EvaluationRow } from '~~/server/types/db'
import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, throwError } from '~~/server/utils/functions'

// โหลด assignment จาก :assign_id และตรวจว่าผู้ใช้เกี่ยวข้อง (admin / กรรมการ / ผู้รับการประเมิน)
export async function loadAssignment(e: H3Event) {
    const user = reqAuth(e)
    const assign = await exist<AssignmentRow>('assignments', { id: Number(e.context.params?.assign_id) })

    const isEvaluatee = assign.evaluatee_id === user.id
    const isEvaluator = assign.evaluator_id === user.id
    if (user.role !== 'admin' && !isEvaluatee && !isEvaluator) throwError(403, 'ไม่มีสิทธิ์เข้าถึงข้อมูลนี้')

    return { user, assign, isEvaluatee, isEvaluator }
}

// assignment ทั้งหมดของผู้รับการประเมินคนนี้ในหัวข้อเดียวกัน (มีกรรมการหลายคน แต่ประเมินตนเองชุดเดียว)
export async function siblingIds(assign: AssignmentRow): Promise<number[]> {
    const rows = await db('assignments').where({ eval_id: assign.eval_id, evaluatee_id: assign.evaluatee_id }).select('id')
    return rows.map((r: any) => r.id)
}

// กรรมการยืนยันส่งผลแล้วหรือยัง
export async function isSubmitted(assign_id: number | string) {
    const row = await db('assessments').where({ assign_id, role: 'committee', status: 'completed' }).first()
    return !!row
}

// ต้องอยู่ในช่วงวันที่เปิดประเมิน (5.1.2)
export async function ensureOpen(eval_id: number | string) {
    const ev = await exist<EvaluationRow>('evaluations', { id: eval_id } as any)
    const today = ymd(new Date())
    const start = ymd(new Date(ev.start_date))
    const end = ymd(new Date(ev.end_date))
    if (today < start || today > end) throwError(403, `อยู่นอกช่วงเวลาการประเมิน (${start} ถึง ${end})`)
}

// วันที่แบบ YYYY-MM-DD ตามเวลาเครื่อง (กันวันเลื่อนจาก timezone)
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
