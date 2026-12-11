<script setup>
definePageMeta({ layout: 'dashboard' })

const assignments = useList(() => assignmentApi.list(evalFilter.value ? { eval_id: evalFilter.value } : {}))
const evaluations = useList(evaluationApi.list)
const users = useList(userApi.list)
const evalFilter = ref(undefined)

onMounted(() => {
  assignments.load()
  evaluations.load()
  users.load()
})
watch(evalFilter, assignments.load)

const evaluationOptions = computed(() => evaluations.rows.map(e => ({ label: e.title, value: e.id })))
const userOptions = role => users.rows.filter(u => u.role === role).map(u => ({ label: `${fullName(u.fname, u.lname)} (@${u.username})`, value: u.id }))
const positionOptions = ['ประธาน', 'กรรมการ', 'เลขานุการ']

const columns = [
  { key: 'evaluation_title', label: 'Evaluation topic' },
  { key: 'evaluator', label: 'Evaluator', value: r => fullName(r.evaluator_fname, r.evaluator_lname, r.evaluator_username) },
  { key: 'evaluatee', label: 'Evaluatee', value: r => fullName(r.evaluatee_fname, r.evaluatee_lname, r.evaluatee_username) },
  { key: 'position', label: 'Position' },
  { key: 'self_status', label: 'Self', value: r => statusLabel(r.self_status) },
  { key: 'com_status', label: 'Evaluator', value: r => statusLabel(r.com_status) },
  { key: 'action', label: '' },
]

const modal = useFormModal(() => ({ eval_id: undefined, evaluator_id: undefined, evaluatee_id: undefined, position: 'กรรมการ' }))
const { confirm, alert } = useDialog()

function edit(row) {
  modal.show({ id: row.id, eval_id: row.eval_id, evaluator_id: row.evaluator_id, evaluatee_id: row.evaluatee_id, position: row.position })
}

async function save() {
  const f = modal.form
  try {
    if (modal.isEdit) await assignmentApi.update(f.id, f)
    else await assignmentApi.create(f)
    alert('Assignment saved.', { title: modal.isEdit ? 'Assignment updated' : 'Assignment created', type: 'success' })
    modal.close()
    assignments.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function remove(row) {
  if (!await confirm('This assignment and its scores will be removed.', { title: 'Delete assignment?', type: 'error', okLabel: 'Delete' })) return
  try {
    await assignmentApi.remove(row.id)
    alert('Assignment deleted.', { title: 'Deleted', type: 'success' })
    assignments.load()
  } catch (e) {
    alert(errMsg(e), { title: 'Delete failed', type: 'error' })
  }
}
</script>

<template>
  <PageShell title="Assignments">
    <template #actions>
      <UButton label="Create assignment" icon="i-lucide-plus" @click="modal.show()" />
    </template>

    <UAlert v-if="assignments.error || evaluations.error || users.error" color="error" variant="soft"
      :description="assignments.error || evaluations.error || users.error" />

    <TableCard :rows="assignments.rows" :columns="columns" :loading="assignments.loading" label="assignments">
      <template #filters>
        <USelect v-model="evalFilter" :items="evaluationOptions" placeholder="All evaluations" size="sm" class="w-56" />
        <UButton v-if="evalFilter" icon="i-lucide-x" size="xs" variant="ghost" @click="evalFilter = undefined" />
      </template>
      <template #self_status="{ row, value }"><span :class="statusBadge(row.self_status)">{{ value }}</span></template>
      <template #com_status="{ row, value }"><span :class="statusBadge(row.com_status)">{{ value }}</span></template>
      <template #action="{ row }">
        <RowMenu @edit="edit(row)" @delete="remove(row)" />
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.isEdit ? 'Edit assignment' : 'Create assignment'" :error="modal.error" @submit="save">
      <BaseField label="Evaluation" class="sm:col-span-2">
        <USelect v-model="modal.form.eval_id" :items="evaluationOptions" placeholder="Select evaluation" />
      </BaseField>
      <BaseField label="Evaluator">
        <USelect v-model="modal.form.evaluator_id" :items="userOptions('evaluator')" placeholder="Select evaluator" />
      </BaseField>
      <BaseField label="Evaluatee">
        <USelect v-model="modal.form.evaluatee_id" :items="userOptions('evaluatee')" placeholder="Select evaluatee" />
      </BaseField>
      <BaseField label="Position" class="sm:col-span-2">
        <USelect v-model="modal.form.position" :items="positionOptions" />
      </BaseField>
    </FormModal>
  </PageShell>
</template>
