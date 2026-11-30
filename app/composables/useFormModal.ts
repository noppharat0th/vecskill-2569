// modal ฟอร์มสร้าง/แก้ไข
//
//   const modal = useFormModal(() => ({ id: null, name: '' }))   // ค่าเริ่มต้นของฟอร์ม
//
//   modal.show()      เปิดแบบสร้างใหม่
//   modal.show(row)   เปิดแบบแก้ไข (เอาค่าจาก row มาใส่ฟอร์ม)
//   modal.close()     ปิด
//   modal.form        ข้อมูลในฟอร์ม
//   modal.isEdit      true = กำลังแก้ไข
//   modal.error       ข้อความ error ที่แสดงใน modal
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
