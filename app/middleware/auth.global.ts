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

  const role = user.value?.role
  if (!role) return navigateTo('/')

  if (user.value?.is_reset === 1) {
    if (to.path !== '/change-password') return navigateTo('/change-password')
    return
  }

  const home = homePath(role)
  const section = '/' + to.path.split('/')[1]
  if (['/admin', '/evaluator', '/evaluatee'].includes(section) && section !== home) return navigateTo(home)
})
