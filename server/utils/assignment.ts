import type { H3Event } from 'h3'
import type { AssignmentRow, EvaluationRow, Total } from '~~/server/types/db'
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

// assignment ทั้งหมดของผู้รับการประเมินคนนี้ในหัวข้อเดียวกัน (มีกรรมการหลายคน แต่ประเมินตนเองชุดเดียว) // getEvaluateeAssignmentIds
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
    const fmt = (d: string | Date) => new Date(d).toLocaleDateString('en-CA')
    const [today, start, end] = [fmt(new Date()), fmt(ev.start_date), fmt(ev.end_date)]
    if (today < start || today > end) throwError(403, `อยู่นอกช่วงเวลาการประเมิน (${start} ถึง ${end})`)
}

export const percent = (part: number, total: number) => total ? Math.round(part / total * 100) : 0

// สรุปผลของ role หนึ่งใน assignment: จำนวนที่บันทึก, คะแนนถ่วงน้ำหนัก, ร้อยละ
export function summarize(items: any[], role: 'self' | 'committee', total: Total) {
    const mine = items.filter(s => s.role === role)
    const points = mine.reduce((sum, s) => {
        // score 1-4 คิดเป็นสัดส่วน, แบบ มี/ไม่มี ได้เต็มหรือศูนย์
        const ratio = s.type === 'score' ? Number(s.score) / 4 : s.bool_score === 'มี' ? 1 : 0
        return sum + ratio * Number(s.weight)
    }, 0)
 
    return {
        count: mine.length,
        done: mine.filter(s => s.status === 'completed').length,
        points,
        progress: percent(mine.length, total.count),
        percent: percent(points, total.weight),
    }
}