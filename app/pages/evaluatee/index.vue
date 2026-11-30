<script setup>
definePageMeta({ layout: 'dashboard' })

const evalId = ref('')
const source = MOCK_ASSESSMENT
  ? mockAssessment
  : { assignments: () => assignmentApi.list(), indicators: indicatorApi.list, levels: indicatorApi.levels }

const assignments = useList(source.assignments)
const indicators = useList(async () => {
  const rows = await source.indicators(evalId.value)
  const levels = await Promise.all(rows.map(row => source.levels(row.id)))
  return rows.map((row, i) => ({ score: undefined, evidence: '', details: [], ...row, levels: levels[i] }))
})

const evaluationOptions = computed(() => {
  const topics = new Map(assignments.rows.map(a => [String(a.eval_id), a.evaluation_title]))
  return [...topics].map(([value, label]) => ({ value, label }))
})

async function load() {
  await assignments.load()
  evalId.value ||= evaluationOptions.value[0]?.value || ''
}
onMounted(load)
watch(evalId, indicators.load)

const steps = row => [
  { label: 'Score', done: !!row.score },
  { label: 'Evidence', done: !!row.evidence },
  { label: 'Details', done: row.details.length > 0 },
]

function statusOf(row) {
  const done = steps(row).filter(s => s.done).length
  if (done === 3) return 'Complete'
  if (done > 0) return 'In progress'
  return 'Not started'
}

const statusStyle = {
  'Complete': { badge: 'badge-green', dot: 'bg-emerald-500' },
  'In progress': { badge: 'badge-blue', dot: 'bg-blue-500' },
  'Not started': { badge: 'badge-gray', dot: 'bg-gray-400' },
}

const tabs = ['All', 'Not started', 'In progress', 'Complete']
const tab = ref('All')
const countOf = name => name === 'All' ? indicators.rows.length : indicators.rows.filter(row => statusOf(row) === name).length
const visibleRows = computed(() => tab.value === 'All' ? indicators.rows : indicators.rows.filter(row => statusOf(row) === tab.value))

const percent = computed(() => indicators.rows.length ? Math.round(countOf('Complete') / indicators.rows.length * 100) : 0)

const columns = [
  { key: 'code', label: 'ID', value: row => 'IND-' + String(indicators.rows.indexOf(row) + 1).padStart(3, '0') },
  { key: 'steps', label: 'Progress' },
  { key: 'name', label: 'Indicator' },
  { key: 'status', label: 'Status', value: statusOf },
  { key: 'score', label: 'Self score', value: row => row.score },
  { key: 'weight', label: 'Weight', value: row => row.weight + '%' },
  { key: 'type', label: 'Type', value: row => row.type === 'score' ? 'Score 1–4' : 'Yes / No' },
  { key: 'action', label: '' },
]

const committee = computed(() => assignments.rows.filter(a => String(a.eval_id) === evalId.value))
const evaluatorName = a => fullName(a.evaluator_fname, a.evaluator_lname, a.evaluator_username)
const initials = a => (a.evaluator_fname?.[0] ?? '') + (a.evaluator_lname?.[0] ?? '')
const reviewStatus = a => a.com_status === 'completed' ? 'Complete' : a.com_status === 'in_progress' ? 'In progress' : 'Not started'

const modal = useFormModal(() => ({ row: null, score: undefined, evidence: '', details: [] }))

function edit(row) {
  modal.show({ row, score: row.score, evidence: row.evidence, details: row.details.length ? [...row.details] : [''] })
}

function save() {
  const f = modal.form
  f.row.score = f.score
  f.row.evidence = f.evidence
  f.row.details = f.details.filter(Boolean)
  modal.close()
}

function scoreOptions(row) {
  if (!row) return []
  if (row.type === 'boolean') return ['Yes', 'No']
  return row.levels.map(l => ({ label: `${l.level} – ${l.description}`, value: l.level }))
}

function pickFile(event) {
  modal.form.evidence = event.target.files[0]?.name || ''
}

const exportPdf = () => window.print()
</script>

<template>
  <PageShell title="My assessment">
    <template #actions>
      <USelect v-model="evalId" :items="evaluationOptions" placeholder="No evaluation" class="w-64 print:hidden" />
      <UButton label="Export PDF" icon="i-lucide-file-down" class="print:hidden" @click="exportPdf" />
    </template>

    <UAlert v-if="assignments.error || indicators.error" color="error" variant="soft" :description="assignments.error || indicators.error" />

    <TableCard :rows="visibleRows" :columns="columns" :loading="indicators.loading" label="indicators" empty-text="No indicators.">
      <template #top>
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-3 pt-2">
          <nav class="flex gap-4 text-sm">
            <button
              v-for="name in tabs" :key="name" type="button"
              class="-mb-px flex items-center gap-1.5 border-b-2 pb-2"
              :class="tab === name ? 'border-gray-900 font-medium text-gray-900' : 'border-transparent text-gray-500'"
              @click="tab = name"
            >
              {{ name }}
              <span class="rounded bg-gray-100 px-1.5 text-[11px] text-gray-500">{{ countOf(name) }}</span>
            </button>
          </nav>
          <div class="flex items-center gap-2 pb-2">
            <UProgress :model-value="percent" size="sm" class="w-32" />
            <span class="text-xs font-medium text-gray-700">{{ percent }}% complete</span>
          </div>
        </div>
      </template>

      <template #code="{ value }"><span class="font-medium text-gray-900">{{ value }}</span></template>

      <template #steps="{ row }">
        <div class="flex items-center">
          <template v-for="(step, i) in steps(row)" :key="step.label">
            <span v-if="i" class="h-0.5 w-5" :class="step.done && steps(row)[i - 1].done ? 'bg-gray-900' : 'bg-gray-200'" />
            <UTooltip :text="step.label">
              <span class="flex size-5 items-center justify-center rounded-full" :class="step.done ? 'bg-gray-900 text-white' : 'border-2 border-gray-200 bg-white'">
                <UIcon v-if="step.done" name="i-lucide-check" class="size-3" />
              </span>
            </UTooltip>
          </template>
        </div>
      </template>

      <template #name="{ row }">
        <div class="min-w-48 whitespace-normal">
          <p class="font-medium text-gray-900">{{ row.name }}</p>
          <p class="muted">{{ row.description }}</p>
        </div>
      </template>

      <template #status="{ value }">
        <span class="items-center gap-1.5 whitespace-nowrap" :class="statusStyle[value].badge">
          <span class="size-1.5 rounded-full" :class="statusStyle[value].dot" />{{ value }}
        </span>
      </template>

      <template #action="{ row }">
        <RowMenu class="print:hidden" @edit="edit(row)" />
      </template>
    </TableCard>


    <FormModal v-model:open="modal.open" :title="modal.form.row?.name || 'Assessment'" :description="modal.form.row?.description" @submit="save">
      <BaseField label="Self score">
        <USelect v-model="modal.form.score" :items="scoreOptions(modal.form.row)" placeholder="Select" />
      </BaseField>
      <BaseField v-if="modal.form.row?.type_file === 'url'" label="Evidence link">
        <UInput v-model="modal.form.evidence" placeholder="https://" />
      </BaseField>
      <BaseField v-else label="Evidence file (PDF / image)" :hint="modal.form.evidence">
        <input type="file" accept=".pdf,image/*" class="text-sm" @change="pickFile">
      </BaseField>

      <BaseField v-for="(_, i) in modal.form.details" :key="i" :label="`Detail ${i + 1}`" class="sm:col-span-2">
        <UTextarea v-model="modal.form.details[i]" :rows="2" />
      </BaseField>
      <UButton label="Add detail" icon="i-lucide-plus" variant="ghost" class="justify-self-start" @click="modal.form.details.push('')" />
    </FormModal>
  </PageShell>
</template>
