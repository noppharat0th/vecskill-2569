import { sendRes, throwError } from '~~/server/utils/functions'
import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'

export default defineEventHandler(async (e) => {
  const { id } = reqAuth(e)

  const user = await db('users')
    .where({ id })
    .select('id', 'fname', 'lname', 'username', 'role', 'is_reset')
    .first()

  if (!user) throwError(404, 'User not found')

  return sendRes(user)
})
