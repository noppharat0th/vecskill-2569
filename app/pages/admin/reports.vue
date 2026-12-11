<script setup>
definePageMeta({ layout: 'dashboard' })

const evaluations = useList(evaluationApi.list)
const evalId = ref(undefined)
const assignments = useList(() => assignmentApi.list(evalId.value ? { eval_id: evalId.value } : {}))
const assignId = ref('')

onMounted(() => {
  evaluations.load()
  assignments.load()
})
watch(evalId, () => { assignId.value = ''; assignments.load() })

const evaluationOptions = computed(() => evaluations.rows.map(e => ({ label: e.title, value: e.id })))

const columns = [
  { key: 'evaluation_title', label: 'Evaluation topic' },
  { key: 'evaluatee', label: 'Evaluatee', value: r => fullName(r.evaluatee_fname, r.evaluatee_lname, r.evaluatee_username) },
  { key: 'evaluator', label: 'Evaluator', value: r => fullName(r.evaluator_fname, r.evaluator_lname, r.evaluator_username) },
  { key: 'position', label: 'Position' },
  { key: 'self_status', label: 'Self', value: r => statusLabel(r.self_status) },
  { key: 'com_status', label: 'Evaluator', value: r => statusLabel(r.com_status) },
  { key: 'action', label: '' },
]

const current = computed(() => assignments.rows.find(a => String(a.id) === assignId.value))
const print = () => window.print()
</script>

<template>
  <PageShell title="Reports" :description="current ? `${current.evaluation_title} · ${fullName(current.evaluatee_fname, current.evaluatee_lname)} ← ${fullName(current.evaluator_fname, current.evaluator_lname)}` : 'Assessment results by assignment'">
    <template #actions>
      <UButton v-if="current" label="Back" icon="i-lucide-arrow-left" variant="outline" class="print:hidden" @click="assignId = ''" />
      <UButton label="Print" icon="i-lucide-printer" class="print:hidden" @click="print" />
    </template>

    <UAlert v-if="evaluations.error || assignments.error" color="error" variant="soft" :description="evaluations.error || assignments.error" />

    <AssessmentBoard v-if="current" :assign-id="assignId" mode="view" />

    <TableCard v-else :rows="assignments.rows" :columns="columns" :loading="assignments.loading" label="assignments">
      <template #filters>
        <USelect v-model="evalId" :items="evaluationOptions" placeholder="All evaluations" size="sm" class="w-56" />
      </template>
      <template #self_status="{ row, value }"><span :class="statusBadge(row.self_status)">{{ value }}</span></template>
      <template #com_status="{ row, value }"><span :class="statusBadge(row.com_status)">{{ value }}</span></template>
      <template #action="{ row }">
        <UButton label="View" size="xs" variant="outline" @click="assignId = String(row.id)" />
      </template>
    </TableCard>
  </PageShell>
</template>
