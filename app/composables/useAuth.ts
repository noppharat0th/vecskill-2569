import type { AuthPayload } from '~~/shared/types/user'

export const useAuth = () => {
  const user = useState<AuthPayload | null>('auth.user', () => null)
  const isLoggedIn = computed(() => !!user.value)

  // โหลดข้อมูลคนที่ login อยู่ (ใช้ตอนรีเฟรชหน้า)
  const fetchMe = async () => {
    user.value = await api.get<AuthPayload>('/auth/me')
    return user.value
  }

  const login = async (form: { username: string, password: string }) => {
    await api.post('/auth/login', form)
    const me = await fetchMe()
    // ยังใช้รหัสชั่วคราว -> ไปตั้งรหัสใหม่ก่อน
    await navigateTo(me?.is_reset === 1 ? '/change-password' : homePath(me?.role))
  }

  const logout = async () => {
    user.value = null
    await api.post('/auth/logout')
    await navigateTo('/')
  }

  return { user, isLoggedIn, fetchMe, login, logout }
}
