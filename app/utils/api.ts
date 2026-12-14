export async function api(method, url, body) {
  const fetcher = import.meta.server ? useRequestFetch() : $fetch
  try {
    const res = await fetcher('/api' + url, { method, body })
    return res.data
  } catch (e) {
    notify(e.data?.message || 'เกิดข้อผิดพลาด', 'error')
    throw e
  }
}

export function notify(title, color = 'success') {
  const icon = color === 'error' ? 'i-lucide-circle-x' : 'i-lucide-circle-check'
  useToast().add({ title, color, icon })
}

export const confirmBox = reactive({ open: false, text: '', resolve: null })

export function ask(text = 'ต้องการลบหรือไม่?') {
  confirmBox.text = text
  confirmBox.open = true
  return new Promise(resolve => { confirmBox.resolve = resolve })
}

export function answer(ok) {
  confirmBox.open = false
  confirmBox.resolve(ok)
}
