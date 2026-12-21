import { reqRole } from '~~/server/utils/auth'
import { BACKUP_TABLES } from '~~/server/utils/backup'
import { db } from '~~/server/utils/db'
import { sendRes } from '~~/server/utils/functions'

export default defineEventHandler(async (e) => {
  reqRole(e, ['admin'])
  const data: Record<string, any[]> = {}
  for (const t of BACKUP_TABLES) data[t] = await db(t).select('*')
  return sendRes(data)
})
