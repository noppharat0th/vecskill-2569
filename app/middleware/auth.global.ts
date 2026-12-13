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

  if (user.value.is_reset === 1) {
    if (to.path !== '/change-password') return navigateTo('/change-password')
    return
  }

  const home = homePath(user.value.role)
  if (to.path !== '/change-password' && !to.path.startsWith(home)) return navigateTo(home)
})
