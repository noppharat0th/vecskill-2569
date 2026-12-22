import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { throwError } from '~~/server/utils/functions'

export async function upload(event: H3Event, { required = true, errorMessage = 'กรุณาแนบไฟล์' } = {}) {
    const parts = await readMultipartFormData(event) ?? []
    const file = parts.find(p => p.name === 'file' && p.filename)
    const fields: Record<string, string> = Object.fromEntries(
        parts.filter(p => p.name && !p.filename).map(p => [p.name!, p.data.toString()]),
    )

    if (!file) {
        if (required) throwError(400, errorMessage)
        return { filePath: null, fields }
    }

    const filePath = `${Date.now()}-${randomUUID()}${extname(file.filename!)}`
    const dir = join(process.cwd(), 'public', 'uploads')
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, filePath), file.data)

    return { filePath, fields }
}