// ตรวจ login ทุกหน้า (ยกเว้นหน้า login) และพาไปหน้าของ role ตัวเอง
export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/') return

  const { user, fetchMe } = useAuth()
  if (!user.value) {
    try {
      await fetchMe()
    } catch {
      return navigateTo('/')
    }
  }
  if (!user.value?.role) return navigateTo('/')

  // ยังใช้รหัสชั่วคราว -> ต้องเปลี่ยนรหัสก่อน
  if (user.value.is_reset === 1) {
    return to.path === '/change-password' ? undefined : navigateTo('/change-password')
  }

  // เข้าหน้าของ role อื่นไม่ได้
  const home = homePath(user.value.role)
  const section = '/' + to.path.split('/')[1]
  if (['/admin', '/evaluator', '/evaluatee'].includes(section) && section !== home) return navigateTo(home)
})
