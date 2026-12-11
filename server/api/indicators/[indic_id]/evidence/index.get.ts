import type { IndicatorRow } from '~~/server/types/db'
import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, sendRes } from '~~/server/utils/functions'

// ดูหลักฐานของตัวชี้วัด (ของตัวเอง หรือระบุ ?user_id= สำหรับกรรมการ/แอดมิน)
export default defineEventHandler(async (e) => {
    const indic_id = Number(e.context.params?.indic_id)
    const user = reqAuth(e)
    const { user_id } = getQuery(e)

    await exist<IndicatorRow>('indicators', { id: indic_id })

    const uid = user.role !== 'evaluatee' && user_id ? Number(user_id) : user.id
    const row = await db('evidence').where({ indic_id, user_id: uid }).first()
    return sendRes(row ?? null)
})
