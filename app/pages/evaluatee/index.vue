<script setup>
definePageMeta({ layout: 'dashboard' })

const assignments = useList(() => assignmentApi.list())
const assignId = ref('')

const options = computed(() => assignments.rows.map(a => ({
  value: String(a.id),
  label: `${a.evaluation_title} · ${fullName(a.evaluator_fname, a.evaluator_lname, a.evaluator_username)} (${a.position})`,
})))
const current = computed(() => assignments.rows.find(a => String(a.id) === assignId.value))

onMounted(async () => {
  await assignments.load()
  assignId.value ||= options.value[0]?.value || ''
})

const exportPdf = () => window.print()
</script>

<template>
  <PageShell title="My assessment" :description="current ? `Evaluator: ${fullName(current.evaluator_fname, current.evaluator_lname)} · ${current.position}` : ''">
    <template #actions>
      <USelect v-model="assignId" :items="options" placeholder="No assignment" class="w-72 print:hidden" />
      <UButton label="Export PDF" icon="i-lucide-file-down" class="print:hidden" @click="exportPdf" />
    </template>

    <UAlert v-if="assignments.error" color="error" variant="soft" :description="assignments.error" />
    <UAlert v-else-if="!assignments.loading && !assignments.rows.length" color="neutral" variant="soft" description="You have no assignments yet." />

    <div v-if="current" class="flex gap-2 text-sm">
      <span>Self: <span :class="statusBadge(current.self_status)">{{ statusLabel(current.self_status) }}</span></span>
      <span>Evaluator: <span :class="statusBadge(current.com_status)">{{ statusLabel(current.com_status) }}</span></span>
    </div>

    <AssessmentBoard :assign-id="assignId" mode="self" />
  </PageShell>
</template>
