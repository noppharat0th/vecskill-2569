import type { AssignmentRow } from '~~/server/types/db'
import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, sendRes, throwError } from '~~/server/utils/functions'

// ดูรายละเอียดการประเมินของ assignment: ตัวชี้วัด + ระดับคะแนน + คะแนนตนเอง/กรรมการ + หลักฐานของผู้รับการประเมิน
export default defineEventHandler(async (e) => {
    const assign_id = Number(e.context.params?.assign_id)
    const user = reqAuth(e)

    const assign = await exist<AssignmentRow>('assignments', { id: assign_id })

    if (user.role !== 'admin' && assign.evaluatee_id !== user.id && assign.evaluator_id !== user.id)
        throwError(403, 'ไม่มีสิทธิ์ดูข้อมูลนี้')

    const indicators = await db('indicators').where({ eval_id: assign.eval_id }).orderBy('id', 'asc')
    const ids = indicators.map((i: any) => i.id)

    const [levels, assessments, evidence] = ids.length
        ? await Promise.all([
            db('levels').whereIn('indic_id', ids).orderBy('level', 'asc'),
            db('assessments').where({ assign_id }).whereIn('indic_id', ids),
            db('evidence').where({ user_id: assign.evaluatee_id }).whereIn('indic_id', ids),
        ])
        : [[], [], []]

    const rows = indicators.map((i: any) => {
        const self = assessments.find((a: any) => a.indic_id === i.id && a.role === 'self')
        const com = assessments.find((a: any) => a.indic_id === i.id && a.role === 'committee')
        return {
            ...i,
            levels: levels.filter((l: any) => l.indic_id === i.id),
            self_score: self?.score ?? null,
            self_bool: self?.bool_score ?? null,
            com_score: com?.score ?? null,
            com_bool: com?.bool_score ?? null,
            evidence: evidence.find((ev: any) => ev.indic_id === i.id) ?? null,
        }
    })

    return sendRes({ assignment: assign, indicators: rows })
})
