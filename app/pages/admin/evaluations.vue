<script setup>
definePageMeta({ layout: 'dashboard' })

const evaluations = useList(evaluationApi.list)
onMounted(evaluations.load)

const columns = [
  { key: 'title', label: 'หัวข้อการประเมิน', wrap: true },
  { key: 'period', label: 'ช่วงเวลาการประเมิน', value: row => dateLabel(row.start_date) + ' – ' + dateLabel(row.end_date) },
  { key: 'action', label: '' },
]

const modal = useFormModal(() => ({ title: '', start_date: '', end_date: '' }))
const { confirm, alert } = useDialog()

async function remove(row) {
  if (!await confirm(`"${row.title}" จะถูกลบถาวร`, { title: 'ลบหัวข้อการประเมิน?', type: 'error', okLabel: 'ลบ' })) return
  try {
    await evaluationApi.remove(row.id)
    alert(`ลบ "${row.title}" แล้ว`, { title: 'ลบหัวข้อการประเมินแล้ว', type: 'success' })
    evaluations.load()
  } catch (e) {
    alert(errMsg(e), { title: 'ลบไม่สำเร็จ', type: 'error' })
  }
}

function edit(row) {
  modal.show({ ...row, start_date: dateInput(row.start_date), end_date: dateInput(row.end_date) })
}

async function save() {
  const f = modal.form
  if (f.start_date > f.end_date) {
    modal.error = 'วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น'
    return
  }

  try {
    if (modal.isEdit) await evaluationApi.update(f.id, f)
    else await evaluationApi.create(f)
    const period = `${dateLabel(f.start_date)} – ${dateLabel(f.end_date)}`
    alert(`"${f.title}" เปิดประเมิน ${period}`, { title: modal.isEdit ? 'แก้ไขหัวข้อการประเมินแล้ว' : 'เพิ่มหัวข้อการประเมินแล้ว', type: 'success' })
    modal.close()
    evaluations.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}
</script>

<template>
  <PageShell title="หัวข้อการประเมิน">
    <template #actions>
      <UButton label="เพิ่มหัวข้อการประเมิน" icon="i-lucide-plus" @click="modal.show()" />
    </template>

    <UAlert v-if="evaluations.error" color="error" variant="soft" :description="evaluations.error" />

    <TableCard :rows="evaluations.rows" :columns="columns" :loading="evaluations.loading">
      <template #action="{ row }">
        <UDropdownMenu :items="rowMenu({ edit: () => edit(row), remove: () => remove(row) })"><UButton color="neutral" icon="i-lucide-ellipsis" variant="ghost" /></UDropdownMenu>
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.isEdit ? 'แก้ไขหัวข้อการประเมิน' : 'เพิ่มหัวข้อการประเมิน'" :error="modal.error" @submit="save">
      <UFormField label="หัวข้อการประเมิน" class="sm:col-span-2"><UInput v-model="modal.form.title" required /></UFormField>
      <UFormField label="วันเริ่มต้น"><UInput v-model="modal.form.start_date" type="date" required /></UFormField>
      <UFormField label="วันสิ้นสุด"><UInput v-model="modal.form.end_date" type="date" required /></UFormField>
    </FormModal>
  </PageShell>
</template>
