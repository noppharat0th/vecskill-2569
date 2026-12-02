import type { User } from '~~/shared/types/user'

export const useAuth = () => {
  const { confirm } = useDialog()
  const user = useState<User | null>('auth.user', () => null)
  const isLoggedIn = computed(() => !!user.value)

  const fetchMe = async () => {
    user.value = await api.get<User>('/auth/me')
    return user.value
  }

  const login = async (form: { username: string, password: string }) => {
    await api.post('/auth/login', form)
    const me = await fetchMe()
    await navigateTo(me?.is_reset === 1 ? '/change-password' : homePath(me?.role))
  }

  const logout = async () => {
    if (!await confirm('You will need to sign in again.', { title: 'Log out?', type: 'error', okLabel: 'Log out' })) return
    user.value = null
    await api.post('/auth/logout')
    await navigateTo('/')
  }

  return { user, isLoggedIn, fetchMe, login, logout }
}
