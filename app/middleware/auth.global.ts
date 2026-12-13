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

  if (user.value.is_reset === 1) {
    return to.path === '/change-password' ? undefined : navigateTo('/change-password')
  }

  const home = homePath(user.value.role)
  const section = '/' + to.path.split('/')[1]
  if (['/admin', '/evaluator', '/evaluatee'].includes(section) && section !== home) return navigateTo(home)
})
