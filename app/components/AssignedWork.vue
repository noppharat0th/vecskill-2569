<script setup>
// หน้างานของ evaluator และ evaluatee (ใช้ไฟล์เดียวกัน ต่างกันที่ role)
const props = defineProps({ role: { type: String, required: true } })
const isEvaluator = props.role === 'evaluator'

const assignments = useList(assignmentApi.list)
onMounted(assignments.load)

// สถานะของตัวเอง: evaluator ดู com_status, evaluatee ดู self_status
function statusOf(row) {
  if (!row) return null
  return isEvaluator ? row.com_status : row.self_status
}

// ชื่อคนอีกฝั่ง: evaluator เห็นชื่อผู้ถูกประเมิน, evaluatee เห็นชื่อกรรมการ
function otherName(row) {
  if (!row) return ''
  if (isEvaluator) return fullName(row.evaluatee_fname, row.evaluatee_lname, row.evaluatee_username)
  return fullName(row.evaluator_fname, row.evaluator_lname, row.evaluator_username)
}

const columns = [
  { key: 'evaluation_title', label: 'Evaluation' },
  { key: 'person', label: isEvaluator ? 'Evaluatee' : 'Evaluator', value: otherName },
  { key: 'position', label: 'Position' },
  { key: 'status', label: 'Progress', value: statusOf },
  { key: 'action', label: '' },
]

const total = computed(() => assignments.rows.length)
const completed = computed(() => assignments.rows.filter(row => statusOf(row) === 'completed').length)
const percent = computed(() => total.value ? Math.round(completed.value / total.value * 100) : 0)

// ----- modal ประเมิน -----
const modalOpen = ref(false)
const selected = ref(null)
const indicators = ref([])
const levels = ref([])
const criteriaLoading = ref(false)
const criteriaError = ref('')
const draft = ref({})

function emptyDraft() {
  return { scores: {}, evidence: {}, files: {}, comments: {}, signature: '', acknowledged: false }
}

async function openAssessment(row) {
  selected.value = row
  draft.value = emptyDraft()
  indicators.value = []
  levels.value = []
  criteriaError.value = ''
  modalOpen.value = true

  criteriaLoading.value = true
  try {
    indicators.value = await indicatorApi.list(row.eval_id)
    // โหลดระดับคะแนนของทุกตัวชี้วัดพร้อมกัน
    const all = await Promise.all(indicators.value.map(i => indicatorApi.levels(i.id)))
    levels.value = all.flat()
  } catch (e) {
    criteriaError.value = errMsg(e)
  }
  criteriaLoading.value = false
}

// ตัวเลือกคะแนนของตัวชี้วัดแต่ละข้อ
function scoreOptions(indicator) {
  if (indicator.type === 'boolean') {
    return [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }]
  }
  return levels.value
    .filter(l => String(l.indic_id) === String(indicator.id))
    .map(l => ({ label: 'Level ' + l.level + ' · ' + l.description, value: String(l.level) }))
}

function pickFile(event, indicatorId) {
  const file = event.target.files[0]
  draft.value.files[indicatorId] = file ? file.name : ''
}
</script>

<template>
  <PageShell
    :title="isEvaluator ? 'My evaluations' : 'My assessment'"
    :description="isEvaluator ? 'Review assigned people and prepare an assessment.' : 'Track your assessment periods, evidence and self-review.'"
  >
    <template #actions>
      <UButton label="Refresh" icon="i-lucide-refresh-cw" variant="outline" :loading="assignments.loading" @click="assignments.load" />
    </template>

    <UAlert v-if="assignments.error" color="error" variant="soft" :description="assignments.error" />

    <!-- สรุปตัวเลข -->
    <div class="grid gap-3 sm:grid-cols-3">
      <div class="card p-4">
        <p class="muted">Assigned evaluations</p>
        <p class="big-number">{{ total }}</p>
      </div>
      <div class="card p-4">
        <p class="muted">Completed</p>
        <p class="big-number">{{ completed }} / {{ total }}</p>
      </div>
      <div class="card p-4">
        <p class="muted">Overall progress {{ percent }}%</p>
        <UProgress :model-value="percent" class="mt-4" />
      </div>
    </div>

    <TableCard :rows="assignments.rows" :columns="columns" :loading="assignments.loading" label="assignments">
      <template #status="{ value }">
        <span v-if="value === 'completed'" class="badge-green">Completed</span>
        <span v-else-if="value === 'in_progress'" class="badge-blue">In progress</span>
        <span v-else class="badge-gray">Not started</span>
      </template>

      <template #action="{ row }">
        <UButton :label="isEvaluator ? 'Review' : 'Open'" variant="ghost" size="sm" @click="openAssessment(row)" />
      </template>
    </TableCard>

    <!-- modal ประเมิน -->
    <UModal v-model:open="modalOpen">
      <template #content>
        <div class="max-h-[90vh] space-y-5 overflow-y-auto p-6">
          <header>
            <p class="muted">{{ isEvaluator ? 'Evaluator review' : 'Self assessment' }}</p>
            <h2 class="title">{{ selected?.evaluation_title }}</h2>
            <p class="text-sm text-gray-500">{{ otherName(selected) }} · {{ selected?.position }}</p>
          </header>

          <UAlert color="warning" variant="soft" title="Preview only — entries are not saved" description="The backend does not have assessment APIs yet." />
          <UAlert v-if="criteriaError" color="error" variant="soft" :description="criteriaError" />

          <p v-if="criteriaLoading" class="muted py-10 text-center">Loading criteria…</p>

          <div v-else-if="indicators.length === 0" class="empty-box">
            <p class="subtitle">No indicators found</p>
            <p class="muted">The administrator has not added criteria to this evaluation.</p>
          </div>

          <!-- ตัวชี้วัดแต่ละข้อ -->
          <div v-for="(indicator, i) in indicators" :key="indicator.id" class="card space-y-4 p-4">
            <div>
              <h3 class="subtitle">{{ i + 1 }}. {{ indicator.name }} ({{ indicator.weight }}%)</h3>
              <p class="text-sm text-gray-500">{{ indicator.description }}</p>
            </div>

            <BaseField :label="isEvaluator ? 'Your rating' : 'Self rating'">
              <USelect v-model="draft.scores[indicator.id]" :items="scoreOptions(indicator)" placeholder="Select a rating" />
            </BaseField>

            <!-- evaluatee แนบหลักฐาน -->
            <template v-if="!isEvaluator">
              <BaseField v-if="indicator.type_file === 'url'" label="Evidence link">
                <UInput v-model="draft.evidence[indicator.id]" type="url" placeholder="https://" />
              </BaseField>
              <BaseField v-else label="Evidence file">
                <input type="file" @change="pickFile($event, indicator.id)">
              </BaseField>
            </template>

            <BaseField :label="isEvaluator ? 'Evaluator comment' : 'Self reflection'">
              <UTextarea v-model="draft.comments[indicator.id]" :rows="3" />
            </BaseField>
          </div>

          <!-- evaluator ยืนยันผล -->
          <div v-if="isEvaluator" class="space-y-3 rounded-xl bg-gray-50 p-4">
            <h3 class="subtitle">Review confirmation</h3>
            <BaseField label="Evaluator name">
              <UInput v-model="draft.signature" placeholder="Type your full name" />
            </BaseField>
            <UCheckbox v-model="draft.acknowledged" label="I confirm that this review is complete and accurate." />
          </div>

          <footer class="flex justify-end gap-2 border-t border-gray-100 pt-4">
            <UButton label="Close" variant="ghost" @click="modalOpen = false" />
            <UButton v-if="isEvaluator" label="Submit review" disabled />
            <template v-else>
              <UButton label="Export PDF" variant="outline" disabled />
              <UButton label="Submit" disabled />
            </template>
          </footer>
        </div>
      </template>
    </UModal>
  </PageShell>
</template>
