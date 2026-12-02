<script setup>
definePageMeta({ layout: 'dashboard' })

const evalId = ref('')
const evaluations = useList(evaluationApi.list)
const indicators = useList(() => indicatorApi.list(evalId.value))

const evaluationOptions = computed(() => evaluations.rows.map(e => ({ label: e.title, value: String(e.id) })))

onMounted(async () => {
  await evaluations.load()
  evalId.value = evaluationOptions.value[0]?.value || ''
})

watch(evalId, indicators.load)

const columns = [
  { key: 'name', label: 'Indicator' },
  { key: 'description', label: 'Description' },
  { key: 'weight', label: 'Weight' },
  { key: 'type', label: 'Scoring' },
  { key: 'type_file', label: 'Evidence' },
  { key: 'action', label: '' },
]
const typeOptions = [{ label: 'Score 1–4', value: 'score' }, { label: 'Yes / No', value: 'boolean' }]
const evidenceOptions = [{ label: 'File upload', value: 'file' }, { label: 'URL link', value: 'url' }]

const defaultLevels = () => [
  { level: 1, description: 'ปฏิบัติได้ต่ำกว่าระดับที่คาดหวังมาก' },
  { level: 2, description: 'ปฏิบัติได้ต่ำกว่าระดับที่คาดหวัง' },
  { level: 3, description: 'ปฏิบัติได้ตามระดับที่คาดหวัง' },
  { level: 4, description: 'ปฏิบัติได้สูงกว่าระดับที่คาดหวัง' },
]
const levels = ref([])

const modal = useFormModal(() => ({ eval_id: evalId.value, name: '', description: '', weight: 1, type: 'score', type_file: 'file' }))
const { confirm, alert } = useDialog()

async function open(row) {
  modal.show(row)
  levels.value = defaultLevels()
  if (row?.type !== 'score') return
  try {
    levels.value = await indicatorApi.levels(row.id)
  } catch (e) {
    modal.error = 'Could not load score levels: ' + errMsg(e)
  }
}

async function save() {
  const f = modal.form
  try {
    if (modal.isEdit) await indicatorApi.update(f.id, f)
    else await indicatorApi.create({ ...f, levels: levels.value })
    alert(`"${f.name}" was ${modal.isEdit ? 'updated' : 'added'}.`, { title: modal.isEdit ? 'Indicator updated' : 'Indicator added', type: 'success' })
    modal.close()
    indicators.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function remove(row) {
  if (!await confirm(`"${row.name}" will be removed permanently.`, { title: 'Delete indicator?', type: 'error', okLabel: 'Delete' })) return
  try {
    await indicatorApi.remove(row.id)
    alert(`"${row.name}" was deleted.`, { title: 'Indicator deleted', type: 'success' })
    indicators.load()
  } catch (e) {
    alert(errMsg(e), { title: 'Delete failed', type: 'error' })
  }
}
</script>

<template>
  <PageShell title="Indicators">
    <template #actions>
      <UButton label="Add indicator" icon="i-lucide-plus" :disabled="!evalId" @click="open()" />
    </template>

    <UAlert v-if="evaluations.error || indicators.error" color="error" variant="soft" :description="evaluations.error || indicators.error" />

    <div class="card p-4">
      <BaseField label="Evaluation topic">
        <USelect v-model="evalId" :items="evaluationOptions" placeholder="Create an evaluation first" />
      </BaseField>
    </div>

    <TableCard :rows="indicators.rows" :columns="columns" :loading="indicators.loading" label="indicators">
      <template #type="{ value }">
        <span :class="value === 'score' ? 'badge-violet' : 'badge-blue'">{{ value === 'score' ? 'Score 1–4' : 'Yes / No' }}</span>
      </template>
      <template #type_file="{ value }">{{ value === 'file' ? 'File upload' : 'URL link' }}</template>
      <template #action="{ row }">
        <RowMenu @edit="open(row)" @delete="remove(row)" />
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.isEdit ? 'Edit indicator' : 'Add indicator'" :error="modal.error" @submit="save">
      <BaseField label="Indicator name" class="sm:col-span-2"><UInput v-model="modal.form.name" required /></BaseField>
      <BaseField label="Description" class="sm:col-span-2"><UTextarea v-model="modal.form.description" required /></BaseField>
      <BaseField label="Weight"><UInput v-model.number="modal.form.weight" type="number" min="1" required /></BaseField>
      <BaseField label="Evidence"><USelect v-model="modal.form.type_file" :items="evidenceOptions" /></BaseField>
      <BaseField label="Scoring" class="sm:col-span-2"><USelect v-model="modal.form.type" :items="typeOptions" :disabled="modal.isEdit" /></BaseField>

      <template v-if="modal.form.type === 'score'">
        <BaseField v-for="item in levels" :key="item.level" :label="'Level ' + item.level" class="sm:col-span-2">
          <UInput v-model="item.description" :disabled="modal.isEdit" required />
        </BaseField>
      </template>
    </FormModal>
  </PageShell>
</template>
