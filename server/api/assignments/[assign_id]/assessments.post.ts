import type { IndicatorRow } from '~~/server/types/db'
import { db } from '~~/server/utils/db'
import { exist, sendRes, throwError } from '~~/server/utils/functions'
import { ensureOpen, isSubmitted, loadAssignment, siblingIds } from '~~/server/utils/assignment'

// ให้คะแนนตัวชี้วัด: ผู้รับการประเมิน = self, กรรมการ = committee (บันทึกเป็นร่างจนกว่าจะยืนยันส่ง)
export default defineEventHandler(async (e) => {
    const { assign, isEvaluatee, isEvaluator } = await loadAssignment(e)
    const { indic_id, score, hashIt } = await readBody(e)

    if (!isEvaluatee && !isEvaluator) throwError(403, 'ไม่มีสิทธิ์ให้คะแนนได้!')
    await ensureOpen(assign.eval_id)

    const i = await exist<IndicatorRow>('indicators', { id: indic_id })
    if (String(i.eval_id) !== String(assign.eval_id)) throwError(400, 'ตัวชี้วัดไม่อยู่ในหัวข้อการประเมินนี้')

    const ok = i.type === 'score' ? [1, 2, 3, 4].includes(score) : ['มี', 'ไม่มี'].includes(hashIt)
    if (!ok) throwError(400, i.type === 'score' ? 'กรุณาระบุคะแนน 1 - 4' : 'กรุณาระบุ "มี" หรือ "ไม่มี"')

    const value = {
        score: i.type === 'score' ? score : null,
        bool_score: i.type === 'boolean' ? hashIt : null,
    }

    if (isEvaluatee) {
        // ประเมินตนเองชุดเดียว ใช้กับกรรมการทุกคนของหัวข้อนี้
        for (const assign_id of await siblingIds(assign)) {
            await db('assessments')
                .insert({ indic_id, assign_id, role: 'self', status: 'completed', ...value })
                .onConflict(['indic_id', 'assign_id', 'role']).merge(['score', 'bool_score'])
        }
    } else {
        if (await isSubmitted(assign.id)) throwError(403, 'ยืนยันส่งผลการประเมินแล้ว แก้ไขไม่ได้')
        await db('assessments')
            .insert({ indic_id, assign_id: assign.id, role: 'committee', status: 'in_progress', ...value })
            .onConflict(['indic_id', 'assign_id', 'role']).merge(['score', 'bool_score'])
    }

    return sendRes('กรอกคะแนนสำเร็จ!')
})
