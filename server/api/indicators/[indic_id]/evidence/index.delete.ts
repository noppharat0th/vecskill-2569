import { reqRole } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { sendRes } from '~~/server/utils/functions'

// ลบหลักฐานของตัวเองในตัวชี้วัดนี้
export default defineEventHandler(async (e) => {
    const indic_id = Number(e.context.params?.indic_id)
    const user_id = reqRole(e, ['evaluatee']).id

    await db('evidence').where({ indic_id, user_id }).delete()
    return sendRes('ลบหลักฐานสำเร็จ')
})
