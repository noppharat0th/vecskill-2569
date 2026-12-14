import jwt from 'jsonwebtoken'
import type { H3Event } from 'h3'
import { AuthPayload } from '~~/shared/types/user'
import { throwError } from './functions'

// Check Token , Cookie
export function reqAuth(e: H3Event): AuthPayload {
  const token = getCookie(e, 'auth_token')
  if (!token) throwError(401, 'กรุณาเข้าสู่ระบบ')

  try {
     const user = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload

     console.log(user)
     return user
  } catch {
    throwError(401, 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่')
  }
}

// Check Roles
// export function reqRole(event: H3Event, allowedRoles: AuthPayload['role'][]): AuthPayload {
//   const user = reqAuth(event)
//   if (!allowedRoles.includes(user.role)) {
//     throwError(403, 'ไม่มีสิทธิ์เข้าถึง')
//   }
//   return user
// }