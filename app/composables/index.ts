import { ask } from '~/utils/api'

export function useAuth() {
  const user = useState('user', () => null)

  async function fetchMe() {
    user.value = await api('GET', '/auth/me')
  }

  async function login(form) {
    await api('POST', '/auth/login', form)
    await fetchMe()
    if (user.value.is_reset === 1) navigateTo('/change-password')
    else navigateTo(homePath(user.value.role))
  }

  async function logout() {
    if (!await ask('ต้องการออกจากระบบหรือไม่?')) return
    await api('POST', '/auth/logout')
    user.value = null
    navigateTo('/')
  }

  return { user, fetchMe, login, logout }
}
