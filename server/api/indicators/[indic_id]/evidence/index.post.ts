import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import type { IndicatorRow } from '~~/server/types/db'
import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { exist, sendRes, throwError } from '~~/server/utils/functions'

// แนบหลักฐาน: type_file = url -> body { file_url } , type_file = file -> multipart field "file"
export default defineEventHandler(async (e) => {
    const indic_id = Number(e.context.params?.indic_id)
    const user_id = reqAuth(e).id
    const indic = await exist<IndicatorRow>('indicators', { id: indic_id })

    let file_path: string | null = null
    let file_url: string | null = null

    if (indic.type_file === 'url') {
        file_url = (await readBody(e))?.file_url
        if (!file_url) throwError(400, 'กรุณาระบุลิงก์หลักฐาน')
    } else {
        const file = (await readMultipartFormData(e))?.find(f => f.name === 'file' && f.filename)
        if (!file) throwError(400, 'กรุณาแนบไฟล์หลักฐาน')
        const dir = join(process.cwd(), 'public', 'uploads')
        await mkdir(dir, { recursive: true })
        file_path = `${Date.now()}${extname(file.filename!)}`
        await writeFile(join(dir, file_path), file.data)
    }

    await db('evidence').where({ indic_id, user_id }).delete()
    await db('evidence').insert({ indic_id, user_id, file_path, file_url })

    return sendRes('แนบหลักฐานสำเร็จ')
})
