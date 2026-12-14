import type { UserRow } from '~~/server/types/db'
import { reqRole } from '~~/server/utils/auth'
import { reqFields, sendRes, throwError } from '~~/server/utils/functions'
import { db } from '~~/server/utils/db'

export default defineEventHandler(async (e) => {
    reqRole(e, ['admin'])
    const { fname, lname, username, role, password } = await readBody(e)
    reqFields([fname, lname, username, role])

    if (!['evaluator', 'evaluatee'].includes(role)) {
        throwError(400, 'บทบาทไม่ถูกต้อง')
    }

    const existing = await db<UserRow>('users').where({ username }).first()
    if (existing) {
        throwError(409, 'ชื่อผู้ใช้นี้มีอยู่แล้ว')
    }

    const defaultPassword = password || '1234'
    
    await db<UserRow>('users').insert({ 
        fname, 
        lname, 
        username, 
        password: defaultPassword, 
        role 
    })

    return sendRes(`เพิ่ม ${username} สำเร็จ`)
})
