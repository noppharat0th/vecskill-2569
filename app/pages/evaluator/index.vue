<script setup>
definePageMeta({ layout: 'dashboard' })

const assignments = useList(() => assignmentApi.list())
const assignId = ref('')
onMounted(assignments.load)

const columns = [
  { key: 'evaluatee', label: 'Evaluatee', value: r => fullName(r.evaluatee_fname, r.evaluatee_lname, r.evaluatee_username) },
  { key: 'evaluation_title', label: 'Evaluation topic' },
  { key: 'position', label: 'My position' },
  { key: 'self_status', label: 'Self', value: r => statusLabel(r.self_status) },
  { key: 'com_status', label: 'My scoring', value: r => statusLabel(r.com_status) },
  { key: 'action', label: '' },
]

const current = computed(() => assignments.rows.find(a => String(a.id) === assignId.value))
</script>

<template>
  <PageShell v-if="!current" title="My evaluations" description="People you are assigned to evaluate">
    <UAlert v-if="assignments.error" color="error" variant="soft" :description="assignments.error" />
    <TableCard :rows="assignments.rows" :columns="columns" :loading="assignments.loading" label="evaluatees" empty-text="No assignments yet.">
      <template #self_status="{ row, value }"><span :class="statusBadge(row.self_status)">{{ value }}</span></template>
      <template #com_status="{ row, value }"><span :class="statusBadge(row.com_status)">{{ value }}</span></template>
      <template #action="{ row }">
        <UButton label="Open" size="xs" icon="i-lucide-arrow-right" @click="assignId = String(row.id)" />
      </template>
    </TableCard>
  </PageShell>

  <PageShell v-else :title="fullName(current.evaluatee_fname, current.evaluatee_lname, current.evaluatee_username)"
    :description="`${current.evaluation_title} · ${current.position}`">
    <template #actions>
      <UButton label="Back" icon="i-lucide-arrow-left" variant="outline" @click="assignId = ''; assignments.load()" />
    </template>
    <AssessmentBoard :assign-id="assignId" mode="com" />
  </PageShell>
</template>
