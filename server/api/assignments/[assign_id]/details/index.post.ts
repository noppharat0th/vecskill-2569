import type { IndicatorRow } from '~~/server/types/db'
import { db } from '~~/server/utils/db'
import { exist, reqFields, sendRes, throwError } from '~~/server/utils/functions'
import { ensureOpen, loadAssignment } from '~~/server/utils/assignment'

// ผู้รับการประเมินเพิ่มรายละเอียดประกอบตัวชี้วัด (เพิ่มได้หลายรายการ) 5.2.3
export default defineEventHandler(async (e) => {
    const { assign, isEvaluatee } = await loadAssignment(e)
    const { indic_id, detail } = await readBody(e)
    reqFields([indic_id, detail?.trim()])

    if (!isEvaluatee) throwError(403, 'เฉพาะผู้รับการประเมินเท่านั้น')
    await ensureOpen(assign.eval_id)

    const i = await exist<IndicatorRow>('indicators', { id: indic_id })
    if (String(i.eval_id) !== String(assign.eval_id)) throwError(400, 'ตัวชี้วัดไม่อยู่ในหัวข้อการประเมินนี้')

    await db('indic_details').insert({ indic_id, assign_id: assign.id, detail: detail.trim() })
    return sendRes('เพิ่มรายละเอียดสำเร็จ')
})
