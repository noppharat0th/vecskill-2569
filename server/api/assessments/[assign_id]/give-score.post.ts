import type { AssessmentRow, AssignmentRow, IndicatorRow } from '~~/server/types/db'
import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, sendRes, throwError } from '~~/server/utils/functions'

export default defineEventHandler(async (e) => {
    const assign_id = Number(e.context.params?.assign_id)
    const uid = reqAuth(e).id

    // console.log("uuid", uid)
    const { indic_id, score, hashIt } = await readBody(e)

    const assign = await exist<AssignmentRow>('assignments', { id: assign_id })

    console.log(assign)

    let role: 'self' | 'committee' | null

    if (assign.evaluatee_id === uid) role = 'self'
    else if (assign.evaluator_id === uid) role = 'committee'
    else throwError(403, 'ไม่มีสิทธิ์ให้คะแนนได้!')


    const i = await exist<IndicatorRow>('indicators', { id: indic_id })

    const ok = i.type === 'score'
        ? [1, 2, 3, 4].includes(score)
        : ['มี', 'ไม่มี'].includes(hashIt)

    if (!ok) throwError(400, i.type === 'score'
        ? 'กรุณาระบุคะแนน 1 - 4'
        : 'กรุณาระบุ "มี" หรือ "ไม่มี"')

    await db<AssessmentRow>('assessments')
    .insert({
        indic_id,
        assign_id,
        role,
        score: i.type === 'score' ? score : null,
        bool_score: i.type === 'boolean' ? hashIt : null,
        status: role === 'self' ? 'completed' : 'in_progress',
    })
    .onConflict(['indic_id','assign_id', 'role'])
    .merge(['score', 'bool_score'])

    return sendRes('กรอกคะแนนสำเร็จ!')
})
