import type { IndicatorRow } from '~~/server/types/db'
import { reqRole } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, sendRes, throwError } from '~~/server/utils/functions'
import { upload } from '~~/server/utils/upload'

export default defineEventHandler(async (e) => {
    const indic_id = e.context.params?.indic_id
    const user_id = reqRole(e, ['evaluatee']).id
    const { type_file } = await exist<IndicatorRow>('indicators', { id: indic_id })
    let file_path = null, file_url = null

    // console.log("asdawsd")

    if (type_file === 'url') {
        if (!(file_url = (await readBody(e))?.file_url)) throwError(400, 'กรุณาระบุลิงก์หลักฐาน')
    } else {
        file_path = (await upload(e, { errorMessage: 'กรุณาแนบไฟล์หลักฐาน' })).filePath
    }

    await db('evidence').insert({ indic_id, user_id, file_path, file_url }).onConflict(['indic_id', 'user_id']).merge()
    return sendRes('แนบหลักฐานสำเร็จ')
})
