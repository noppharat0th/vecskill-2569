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
    okLabel: 'Confirm',
    cancelLabel: 'Cancel',
  }))

  function confirm(message: string, options: DialogOptions = {}) {
    dialog.value = {
      open: true,
      title: 'Are you sure?',
      type: 'warning',
      okLabel: 'Confirm',
      cancelLabel: 'Cancel',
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
