import { db } from '~~/server/utils/db'
import { sendRes, throwError } from '~~/server/utils/functions'
import { ensureOpen, loadAssignment, siblingIds } from '~~/server/utils/assignment'

// ลบรายละเอียดประกอบตัวชี้วัดของตัวเอง
export default defineEventHandler(async (e) => {
    const { assign, isEvaluatee } = await loadAssignment(e)
    if (!isEvaluatee) throwError(403, 'เฉพาะผู้รับการประเมินเท่านั้น')
    await ensureOpen(assign.eval_id)

    const deleted = await db('indic_details')
        .where({ id: Number(e.context.params?.detail_id) })
        .whereIn('assign_id', await siblingIds(assign))
        .delete()
    if (!deleted) throwError(404, 'ไม่พบข้อมูล')

    return sendRes('ลบรายละเอียดสำเร็จ')
})
