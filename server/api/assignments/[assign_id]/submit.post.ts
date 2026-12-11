import { db } from '~~/server/utils/db'
import { sendRes, throwError } from '~~/server/utils/functions'
import { ensureOpen, isSubmitted, loadAssignment } from '~~/server/utils/assignment'

// กรรมการยืนยันและส่งผลการประเมิน 5.3.10 (หลังส่งแก้ไขไม่ได้)
export default defineEventHandler(async (e) => {
    const { assign, isEvaluator } = await loadAssignment(e)
    if (!isEvaluator) throwError(403, 'เฉพาะกรรมการผู้ประเมินเท่านั้น')
    await ensureOpen(assign.eval_id)
    if (await isSubmitted(assign.id)) throwError(409, 'ยืนยันส่งผลการประเมินไปแล้ว')

    const [{ total }] = await db('indicators').where({ eval_id: assign.eval_id }).count('* as total')
    const [{ scored }] = await db('assessments').where({ assign_id: assign.id, role: 'committee' }).count('* as scored')
    if (!Number(total) || Number(scored) < Number(total)) throwError(400, `ให้คะแนนยังไม่ครบ (${scored}/${total} ตัวชี้วัด)`)

    const review = await db('signatures').where({ assign_id: assign.id }).first()
    if (!review?.comment) throwError(400, 'กรุณาใส่ความคิดเห็นสรุปก่อนส่ง')
    if (!review?.sign_file) throwError(400, 'กรุณาลงนามก่อนส่ง')

    await db('assessments').where({ assign_id: assign.id, role: 'committee' }).update({ status: 'completed' })
    return sendRes('ยืนยันและส่งผลการประเมินสำเร็จ')
})
