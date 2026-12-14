import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import type { IndicatorRow } from '~~/server/types/db'
import { reqRole } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, sendRes, throwError } from '~~/server/utils/functions'

export default defineEventHandler(async (e) => {
    const indic_id = e.context.params?.indic_id
    const user_id = reqRole(e, ['evaluatee']).id
    const { type_file } = await exist<IndicatorRow>('indicators', { id: indic_id })
    let file_path = null, file_url = null

    console.log("asdawsd")

    if (type_file === 'url') {
        if (!(file_url = (await readBody(e))?.file_url)) throwError(400, 'กรุณาระบุลิงก์หลักฐาน')
    } else {
        const f = (await readMultipartFormData(e))?.find(f => f.name === 'file' && f.filename)
        if (!f) throwError(400, 'กรุณาแนบไฟล์หลักฐาน')
        const dir = join(process.cwd(), 'public', 'uploads')
        await mkdir(dir, { recursive: true })
        await writeFile(join(dir, file_path = `${Date.now()}${extname(f.filename!)}`), f.data)
    }

    await db('evidence').insert({ indic_id, user_id, file_path, file_url }).onConflict(['indic_id', 'user_id']).merge()
    return sendRes('แนบหลักฐานสำเร็จ')
})
