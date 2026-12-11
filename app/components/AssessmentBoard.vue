<script setup>

const props = defineProps({
  assignId: { type: [String, Number], default: '' },
  mode: { type: String, default: 'view' },
})

const detail = useList(async () => props.assignId ? (await assessmentApi.detail(props.assignId)).indicators : [])
watch(() => props.assignId, detail.load, { immediate: true })

const selfPercent = computed(() => totalPercent(detail.rows, 'self'))
const comPercent = computed(() => totalPercent(detail.rows, 'com'))

const columns = computed(() => [
  { key: 'name', label: 'Indicator' },
  { key: 'weight', label: 'Weight' },
  { key: 'type', label: 'Type', value: r => r.type === 'score' ? 'Score 1–4' : 'Yes / No' },
  { key: 'self', label: 'Self score', value: r => scoreText(r, 'self') },
  { key: 'com', label: 'Evaluator score', value: r => scoreText(r, 'com') },
  { key: 'evidence', label: 'Evidence' },
  ...(props.mode === 'view' ? [] : [{ key: 'action', label: '' }]),
])

const who = computed(() => props.mode === 'self' ? 'self' : 'com')
const modal = useFormModal(() => ({ row: null, score: undefined, file_url: '', file: null }))
const { alert } = useDialog()

function edit(row) {
  const current = row.type === 'score' ? row[`${who.value}_score`] : row[`${who.value}_bool`]
  modal.show({ row, score: current ?? undefined, file_url: row.evidence?.file_url || '', file: null })
}

function scoreOptions(row) {
  if (!row) return []
  if (row.type === 'boolean') return ['มี', 'ไม่มี']
  const levels = row.levels?.length ? row.levels : [1, 2, 3, 4].map(level => ({ level, description: '' }))
  return levels.map(l => ({ label: `${l.level}${l.description ? ' – ' + l.description : ''}`, value: l.level }))
}

async function save() {
  const f = modal.form
  const row = f.row
  try {
    if (f.score !== undefined && f.score !== null && f.score !== '') {
      await assessmentApi.giveScore(props.assignId, row.type === 'score'
        ? { indic_id: row.id, score: Number(f.score) }
        : { indic_id: row.id, hashIt: f.score })
    }
    if (props.mode === 'self') {
      if (row.type_file === 'url' && f.file_url && f.file_url !== row.evidence?.file_url)
        await indicatorApi.saveEvidenceUrl(row.id, f.file_url)
      if (row.type_file === 'file' && f.file)
        await indicatorApi.saveEvidenceFile(row.id, f.file)
    }
    alert(`"${row.name}" saved.`, { title: 'Saved', type: 'success' })
    modal.close()
    detail.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function removeEvidence() {
  try {
    await indicatorApi.removeEvidence(modal.form.row.id)
    modal.form.row.evidence = null
    modal.form.file_url = ''
    detail.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}
</script>

<template>
  <div class="space-y-4">
    <UAlert v-if="detail.error" color="error" variant="soft" :description="detail.error" />

    <section class="grid gap-4 sm:grid-cols-3">
      <div class="card p-4">
        <p class="muted">Indicators</p>
        <p class="big-number">{{ detail.rows.length }}</p>
      </div>
      <div class="card p-4">
        <p class="muted">Self score</p>
        <p class="big-number">{{ selfPercent }}%</p>
      </div>
      <div class="card p-4">
        <p class="muted">Evaluator score</p>
        <p class="big-number">{{ comPercent }}%</p>
      </div>
    </section>

    <TableCard :rows="detail.rows" :columns="columns" :loading="detail.loading" label="indicators"
      :empty-text="assignId ? 'No indicators in this evaluation.' : 'Select an assignment.'">
      <template #name="{ row }">
        <div class="min-w-48 whitespace-normal">
          <p class="font-medium text-gray-900">{{ row.name }}</p>
          <p class="muted">{{ row.description }}</p>
        </div>
      </template>
      <template #evidence="{ row }">
        <a v-if="evidenceLink(row.evidence)" :href="evidenceLink(row.evidence)" target="_blank" class="text-blue-600 underline">
          {{ row.evidence.file_url ? 'Link' : 'File' }}
        </a>
        <span v-else class="muted">—</span>
      </template>
      <template #action="{ row }">
        <UButton :label="mode === 'self' ? 'Assess' : 'Score'" size="xs" variant="outline" class="print:hidden" @click="edit(row)" />
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.form.row?.name || 'Assessment'" :description="modal.form.row?.description" :error="modal.error" @submit="save">
      <BaseField :label="mode === 'self' ? 'Self score' : 'Evaluator score'" class="sm:col-span-2">
        <USelect v-model="modal.form.score" :items="scoreOptions(modal.form.row)" placeholder="Select" />
      </BaseField>

      <BaseField v-if="mode === 'com'" label="Self score (evaluatee)" class="sm:col-span-2">
        <p class="text-sm">{{ modal.form.row ? scoreText(modal.form.row, 'self') : '—' }}</p>
      </BaseField>

      <template v-if="mode === 'self'">
        <BaseField v-if="modal.form.row?.type_file === 'url'" label="Evidence link" class="sm:col-span-2">
          <UInput v-model="modal.form.file_url" placeholder="https://" />
        </BaseField>
        <BaseField v-else label="Evidence file (PDF / image)" class="sm:col-span-2" :hint="modal.form.row?.evidence?.file_path || ''">
          <input type="file" accept=".pdf,image/*" class="text-sm" @change="modal.form.file = $event.target.files[0] || null">
        </BaseField>
        <UButton v-if="modal.form.row?.evidence" label="Remove evidence" icon="i-lucide-trash-2" color="error" variant="ghost"
          class="justify-self-start" @click="removeEvidence" />
      </template>
    </FormModal>
  </div>
</template>
