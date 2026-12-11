<script setup>
definePageMeta({ layout: 'dashboard' })

const evaluations = useList(evaluationApi.list)
onMounted(evaluations.load)

const columns = [
  { key: 'title', label: 'Evaluation topic' },
  { key: 'period', label: 'Assessment period', value: row => dateLabel(row.start_date) + ' – ' + dateLabel(row.end_date) },
  { key: 'action', label: '' },
]

const modal = useFormModal(() => ({ title: '', start_date: '', end_date: '' }))
const { confirm, alert } = useDialog()

async function remove(row) {
  if (!await confirm(`"${row.title}" will be removed permanently.`, { title: 'Delete evaluation?', type: 'error', okLabel: 'Delete' })) return
  try {
    await evaluationApi.remove(row.id)
    alert(`"${row.title}" was deleted.`, { title: 'Evaluation deleted', type: 'success' })
    evaluations.load()
  } catch (e) {
    alert(errMsg(e), { title: 'Delete failed', type: 'error' })
  }
}

function edit(row) {
  modal.show({ ...row, start_date: dateInput(row.start_date), end_date: dateInput(row.end_date) })
}

async function save() {
  const f = modal.form
  if (f.start_date > f.end_date) {
    modal.error = 'End date must be on or after the start date.'
    return
  }

  try {
    if (modal.isEdit) await evaluationApi.update(f.id, f)
    else await evaluationApi.create(f)
    const period = `${dateLabel(f.start_date)} – ${dateLabel(f.end_date)}`
    alert(`"${f.title}" is open ${period}.`, { title: modal.isEdit ? 'Evaluation updated' : 'Evaluation created', type: 'success' })
    modal.close()
    evaluations.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}
</script>

<template>
  <PageShell title="Evaluations">
    <template #actions>
      <UButton label="Create evaluation" icon="i-lucide-plus" @click="modal.show()" />
    </template>

    <UAlert v-if="evaluations.error" color="error" variant="soft" :description="evaluations.error" />

    <TableCard :rows="evaluations.rows" :columns="columns" :loading="evaluations.loading" label="evaluations">
      <template #action="{ row }">
        <RowMenu @edit="edit(row)" @delete="remove(row)" />
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.isEdit ? 'Edit evaluation' : 'Create evaluation'" :error="modal.error" @submit="save">
      <BaseField label="Evaluation topic" class="sm:col-span-2"><UInput v-model="modal.form.title" required /></BaseField>
      <BaseField label="Start date"><UInput v-model="modal.form.start_date" type="date" required /></BaseField>
      <BaseField label="End date"><UInput v-model="modal.form.end_date" type="date" required /></BaseField>
    </FormModal>
  </PageShell>
</template>
