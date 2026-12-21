import { reqRole } from '~~/server/utils/auth'
import { BACKUP_TABLES } from '~~/server/utils/backup'
import { db } from '~~/server/utils/db'
import { sendRes, throwError } from '~~/server/utils/functions'

const isoDate = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/
const normalizeRow = (row: Record<string, any>) =>
  Object.fromEntries(
    Object.entries(row).map(([k, v]) => [k, typeof v === 'string' && isoDate.test(v) ? new Date(v).toLocaleString('sv-SE') : v]),
  )

export default defineEventHandler(async (e) => {
  reqRole(e, ['admin'])
  const body = await readBody(e)
  const data = body?.data?.users ? body.data : body
  if (!data || !Array.isArray(data.users)) throwError(400, 'ไฟล์สำรองข้อมูลไม่ถูกต้อง')

  await db.transaction(async (trx) => {
    await trx.raw('SET FOREIGN_KEY_CHECKS = 0')
    try {
      for (const t of BACKUP_TABLES) await trx(t).del()
      for (const t of BACKUP_TABLES) if (data[t]?.length) await trx(t).insert(data[t].map(normalizeRow))
    } finally {
      await trx.raw('SET FOREIGN_KEY_CHECKS = 1')
    }
  })

  return sendRes('กู้คืนข้อมูลสำเร็จ')
})
