import { db } from '~~/server/utils/db'
import { sendRes } from '~~/server/utils/functions'
import { isSubmitted, loadAssignment, siblingIds } from '~~/server/utils/assignment'

// รายละเอียดการประเมินของ assignment:
// ตัวชี้วัด + ระดับคะแนน + คะแนน self/กรรมการ + หลักฐาน + รายละเอียดประกอบ + ความเห็น/ลายเซ็นกรรมการ
export default defineEventHandler(async (e) => {
    const { assign, isEvaluatee } = await loadAssignment(e)
    const siblings = await siblingIds(assign)

    const indicators = await db('indicators').where({ eval_id: assign.eval_id }).orderBy('id')
    const ids = indicators.map((i: any) => i.id)

    const [levels, scores, evidence, details] = await Promise.all([
        db('levels').whereIn('indic_id', ids).orderBy('level'),
        db('assessments').where({ assign_id: assign.id }),
        db('evidence').where({ user_id: assign.evaluatee_id }).whereIn('indic_id', ids),
        db('indic_details').whereIn('assign_id', siblings).orderBy('id'),
    ])

    const rows = indicators.map((i: any) => {
        const self = scores.find((s: any) => s.indic_id === i.id && s.role === 'self')
        const com = scores.find((s: any) => s.indic_id === i.id && s.role === 'committee')
        return {
            ...i,
            levels: levels.filter((l: any) => l.indic_id === i.id),
            self_score: self?.score ?? null,
            self_bool: self?.bool_score ?? null,
            com_score: com?.score ?? null,
            com_bool: com?.bool_score ?? null,
            evidence: evidence.find((ev: any) => ev.indic_id === i.id) ?? null,
            details: details.filter((d: any) => d.indic_id === i.id),
        }
    })

    // ความเห็น + ลายเซ็นของกรรมการ assignment นี้ (ผู้รับการประเมินเห็นเฉพาะที่ยืนยันส่งแล้ว)
    const submitted = await isSubmitted(assign.id)
    const review = (!isEvaluatee || submitted)
        ? await db('signatures').where({ assign_id: assign.id }).first() ?? null
        : null

    // ความเห็นจากกรรมการทุกคนที่ยืนยันส่งผลแล้ว (ให้ผู้รับการประเมินดู 5.2.9)
    const reviews = await db('signatures as s')
        .join('assignments as a', 's.assign_id', 'a.id')
        .join('users as u', 'a.evaluator_id', 'u.id')
        .whereIn('s.assign_id', siblings)
        .whereExists(q => q.select(db.raw(1)).from('assessments as c')
            .whereRaw('c.assign_id = s.assign_id').andWhere({ 'c.role': 'committee', 'c.status': 'completed' }))
        .select('s.assign_id', 's.comment', 's.sign_file', 'a.position', 'u.fname', 'u.lname')

    return sendRes({ assignment: assign, indicators: rows, review, submitted, reviews })
})
