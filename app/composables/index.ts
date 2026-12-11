import type { User } from '~~/shared/types/user'

export const useAuth = () => {
  const { confirm } = useDialog()
  const user = useState<User | null>('auth.user', () => null)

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
    if (!await confirm('ต้องเข้าสู่ระบบใหม่อีกครั้ง', { title: 'ออกจากระบบ?', type: 'error', okLabel: 'ออกจากระบบ' })) return
    user.value = null
    await api.post('/auth/logout')
    await navigateTo('/')
  }

  return { user, fetchMe, login, logout }
}

type DialogType = 'info' | 'success' | 'warning' | 'error'

type DialogOptions = {
  title?: string
  type?: DialogType
  okLabel?: string
  cancelLabel?: string
}

const icons: Record<DialogType, string> = {
  info: 'i-lucide-info',
  success: 'i-lucide-circle-check',
  warning: 'i-lucide-triangle-alert',
  error: 'i-lucide-circle-x',
}

let resolver: ((ok: boolean) => void) | null = null

export function useDialog() {
  const toast = useToast()
  const dialog = useState('app-dialog', () => ({
    open: false,
    title: '',
    message: '',
    type: 'warning' as DialogType,
    okLabel: 'ยืนยัน',
    cancelLabel: 'ยกเลิก',
  }))

  function confirm(message: string, options: DialogOptions = {}) {
    dialog.value = {
      open: true,
      title: 'ยืนยันการทำรายการ?',
      type: 'warning',
      okLabel: 'ยืนยัน',
      cancelLabel: 'ยกเลิก',
      message,
      ...options,
    }
    return new Promise<boolean>(resolve => { resolver = resolve })
  }

  function close(ok: boolean) {
    dialog.value.open = false
    resolver?.(ok)
    resolver = null
  }

  function alert(message: string, options: DialogOptions = {}) {
    const type = options.type ?? 'info'
    toast.add({
      title: options.title ?? message,
      description: options.title ? message : undefined,
      color: type,
      icon: icons[type],
    })
  }

  return { dialog, confirm, alert, close }
}

export function useList(fetcher: () => Promise<any[]>) {
  const list = reactive({
    rows: [] as any[],
    loading: false,
    error: '',
    load,
  })

  async function load() {
    list.loading = true
    list.error = ''
    try {
      list.rows = await fetcher()
    } catch (e) {
      list.error = errMsg(e)
    }
    list.loading = false
  }

  return list
}

export function useFormModal(emptyForm: () => any) {
  const modal = reactive({
    open: false,
    isEdit: false,
    error: '',
    form: emptyForm(),
    show,
    close,
  })

  function show(row?: any) {
    modal.isEdit = !!row
    modal.form = { ...emptyForm(), ...row }
    modal.error = ''
    modal.open = true
  }

  function close() {
    modal.open = false
  }

  return modal
}
