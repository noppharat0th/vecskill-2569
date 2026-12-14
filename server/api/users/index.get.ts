import { reqRole } from '~~/server/utils/auth'
import { sendRes } from '~~/server/utils/functions'
import { db } from '~~/server/utils/db'

export default defineEventHandler(async (e) => {
    reqRole(e, ['admin'])
    const rows = await db('users')
    return sendRes(rows)
})