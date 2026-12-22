import { reqRole } from '~~/server/utils/auth'
import { BACKUP_TABLES } from '~~/server/utils/backup'
import { db } from '~~/server/utils/db'
import { sendRes, throwError } from '~~/server/utils/functions'

export default defineEventHandler(async (e) => {
  reqRole(e, ['admin'])
  const body = await readBody(e)
  const data = body?.data ?? body

  // ต้องมีครบทุกตาราง กันตารางที่ไม่มีในไฟล์ถูกลบทิ้ง
  if (!BACKUP_TABLES.every(t => Array.isArray(data?.[t]))) throwError(400, 'ไฟล์สำรองข้อมูลไม่ถูกต้อง')

  await db.transaction(async (trx) => {
    await trx.raw('SET FOREIGN_KEY_CHECKS = 0')
    try {
      for (const t of BACKUP_TABLES) {
        await trx(t).del()
        if (data[t].length) await trx(t).insert(data[t])
      }
    } finally {
      await trx.raw('SET FOREIGN_KEY_CHECKS = 1')
    }
  })

  return sendRes('กู้คืนข้อมูลสำเร็จ')
})