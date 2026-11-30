// โหลดรายการข้อมูลจาก API
//
//   const users = useList(userApi.list)
//   onMounted(users.load)
//
//   users.rows     ข้อมูล
//   users.loading  กำลังโหลดอยู่ไหม
//   users.error    ข้อความ error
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
