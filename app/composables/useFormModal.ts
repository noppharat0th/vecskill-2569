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
