import { db } from '~~/server/utils/db'
import { sendRes, throwError } from '~~/server/utils/functions'
import { ensureOpen, isSubmitted, loadAssignment } from '~~/server/utils/assignment'

// กรรมการบันทึกร่าง ความคิดเห็นสรุป + ลงนาม (พิมพ์ชื่อเป็นข้อความ เก็บในคอลัมน์ sign_file) 5.3.5, 5.3.7, 5.3.8
export default defineEventHandler(async (e) => {
    const { assign, isEvaluator } = await loadAssignment(e)
    const { comment, sign_file } = await readBody(e)

    if (!isEvaluator) throwError(403, 'เฉพาะกรรมการผู้ประเมินเท่านั้น')
    await ensureOpen(assign.eval_id)
    if (await isSubmitted(assign.id)) throwError(403, 'ยืนยันส่งผลการประเมินแล้ว แก้ไขไม่ได้')
    if (sign_file && String(sign_file).trim().length > 100) throwError(400, 'ชื่อผู้ลงนามยาวได้ไม่เกิน 100 ตัวอักษร')
    if (comment && String(comment).length > 255) throwError(400, 'ความคิดเห็นยาวได้ไม่เกิน 255 ตัวอักษร')

    const old = await db('signatures').where({ assign_id: assign.id }).first()
    const data = {
        comment: comment ?? old?.comment ?? null,
        sign_file: sign_file?.trim() ?? old?.sign_file ?? '',
    }

    if (old) await db('signatures').where({ id: old.id }).update(data)
    else await db('signatures').insert({ assign_id: assign.id, ...data })

    return sendRes('บันทึกร่างความคิดเห็นสำเร็จ')
})
