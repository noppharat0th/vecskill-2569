import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { throwError } from '~~/server/utils/functions'

export async function upload(
    event: H3Event,
    { required = true, errorMessage = 'กรุณาแนบไฟล์' }: { required?: boolean, errorMessage?: string } = {},
) {
    const parts = await readMultipartFormData(event)
    const file = parts?.find(part => part.name === 'file' && part.filename)
    const fields: Record<string, string> = {}

    for (const part of parts ?? []) {
        if (part.name && !part.filename) fields[part.name] = part.data.toString()
    }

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
