import type { AssignmentRow, IndicatorRow } from '~~/server/types/db'
import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, sendRes, throwError } from '~~/server/utils/functions'

export default defineEventHandler(async (e) => {
    const assign_id = Number(e.context.params?.assign_id)
    const uid = reqAuth(e).id
    const { indic_id, score, hashIt } = await readBody(e)

    const assign = await exist<AssignmentRow>('assignments', { id: assign_id })

    await ensureOpen(assign.eval_id)

    let role: 'committee' | 'self'
    if (assign.evaluatee_id === uid) role = 'self'
    else if (assign.evaluator_id === uid) role = 'committee'
    else throwError(403, 'ไม่มีสิทธิ์ให้คะแนนได้!')

    const i = await exist<IndicatorRow>('indicators', { id: indic_id })
    if (i.eval_id !== assign.eval_id) 
        throwError(400, 'ตัวชี้วัดไม่อยู่ในการประเมินนี้')

    const isScore = i.type === 'score'
    if (isScore 
            ? ![1, 2, 3, 4].includes(score) 
            : !['มี', 'ไม่มี'].includes(hashIt))

        throwError(400, isScore ? 'กรุณาระบุคะแนน 1 - 4' : 'กรุณาระบุ "มี" หรือ "ไม่มี"')

    await db('assessments')
        .insert({
            indic_id,
            assign_id,
            role,
            score: isScore ? score : null,
            bool_score: isScore ? null : hashIt,
            status: role === 'self' ? 'completed' : 'in_progress',
        })
        .onConflict(['indic_id', 'assign_id', 'role'])
        .merge(['score', 'bool_score'])

    return sendRes('กรอกคะแนนสำเร็จ!')
})
