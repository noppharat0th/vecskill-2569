import type { AssessmentRow, AssignmentRow, IndicatorRow } from '~~/server/types/db'
import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, sendRes, throwError } from '~~/server/utils/functions'

export default defineEventHandler(async (e) => {
    const assign_id = Number(e.context.params?.assign_id)
    const uid = reqAuth(e).id
    const { indic_id, score, hashIt } = await readBody(e)

    const assign = await exist<AssignmentRow>('assignments', { id: assign_id })

    let role: 'self' | 'committee' | null

    if (assign.evaluatee_id === uid) role = 'self'
    else if (assign.evaluator_id === uid) role = 'committee'
    else throwError(403, 'ไม่มีสิทธิ์ให้คะแนนได้!')


    const i = await exist<IndicatorRow>('indicators', { id: indic_id })

    const ok = i.type === 'score'
        ? [1, 2, 3, 4].includes(Number(score))
        : ['มี', 'ไม่มี'].includes(hashIt)

    if (!ok) throwError(400, i.type === 'score'
        ? 'กรุณาระบุคะแนน 1 - 4'
        : 'กรุณาระบุ "มี" หรือ "ไม่มี"')

    const assess = await db<AssessmentRow>('assessments').where({ indic_id, assign_id, role }).first()

    const data = {
        score: i.type === 'score' ? Number(score) : null,
        bool_score: i.type === 'boolean' ? hashIt : null,
    }

    await (assess
        ? db<AssessmentRow>('assessments').where({ id: assess.id }).update(data)

        : db<AssessmentRow>('assessments')
            .insert({
                indic_id,
                assign_id,
                role,
                ...data,
                status: role === 'self' ? 'completed' : 'in_progress'
            })
    )

    return sendRes('กรอกคะแนนสำเร็จ!')
})
