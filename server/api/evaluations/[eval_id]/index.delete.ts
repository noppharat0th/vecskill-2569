import { reqRole } from '~~/server/utils/auth'
import { sendRes } from '~~/server/utils/functions'
import { db } from '~~/server/utils/db'
import { EvaluationRow } from '~~/server/types/db'

export default defineEventHandler(async (e) => {
    reqRole(e, ['admin'])
    const id = e.context.params?.eval_id
    
    await db<EvaluationRow>('evaluations').where({ id }).delete()

    return sendRes(`ลบหัวข้อการประเมินสำเร็จ`)
})