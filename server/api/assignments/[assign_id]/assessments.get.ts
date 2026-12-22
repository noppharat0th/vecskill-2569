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
 
    const [levels, scores, evidence, details, submitted, reviews] = await Promise.all([
        db('levels').whereIn('indic_id', ids).orderBy('level'),
        db('assessments').where({ assign_id: assign.id }),
        db('evidence').where({ user_id: assign.evaluatee_id }).whereIn('indic_id', ids),
        db('indic_details').whereIn('assign_id', siblings).orderBy('id'),
        isSubmitted(assign.id),
        // ความเห็นจากกรรมการทุกคนที่ยืนยันส่งผลแล้ว (ให้ผู้รับการประเมินดู 5.2.9)
        db('signatures as s')
            .join('assignments as a', 's.assign_id', 'a.id')
            .join('users as u', 'a.evaluator_id', 'u.id')
            .whereIn('s.assign_id', siblings)
            .whereIn('s.assign_id', db('assessments').select('assign_id').where({ role: 'committee', status: 'completed' }))
            .select('s.assign_id', 's.comment', 's.sign_file', 'a.position', 'u.fname', 'u.lname'),
    ])
 
    const rows = indicators.map((i: any) => {
        const own = (list: any[]) => list.filter(x => x.indic_id === i.id)
        const self = own(scores).find(s => s.role === 'self')
        const com = own(scores).find(s => s.role === 'committee')
 
        return {
            ...i,
            levels: own(levels),
            self_score: self?.score ?? null,
            self_bool: self?.bool_score ?? null,
            com_score: com?.score ?? null,
            com_bool: com?.bool_score ?? null,
            evidence: own(evidence)[0] ?? null,
            details: own(details),
        }
    })
 
    // ความเห็น + ลายเซ็นของกรรมการ assignment นี้ (ผู้รับการประเมินเห็นเฉพาะที่ยืนยันส่งแล้ว)
    const review = !isEvaluatee || submitted
        ? await db('signatures').where({ assign_id: assign.id }).first() ?? null
        : null
 
    return sendRes({ assignment: assign, indicators: rows, review, submitted, reviews })
})
 