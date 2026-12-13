<script setup>
definePageMeta({ layout: 'dashboard' })

const assignments = useList(() => MOCK_EVALUATOR ? mockEvaluator.list() : assignmentApi.list())
onMounted(assignments.load)

const columns = [
  { key: 'evaluatee', label: 'ผู้รับการประเมิน', value: r => personName(r, 'evaluatee') },
  { key: 'evaluation_title', label: 'หัวข้อการประเมิน', wrap: true },
  { key: 'position', label: 'บทบาทของฉัน' },
  { key: 'self_progress', label: 'ประเมินตนเอง', value: r => (r.self_progress ?? 0) + '%' },
  { key: 'com_status', label: 'การประเมินของฉัน', value: r => comStatusLabel(r.com_status) },
  { key: 'action', label: '' },
]

const current = ref(null)
</script>

<template>
  <PageShell title="รายชื่อที่ต้องประเมิน" :description="MOCK_EVALUATOR ? 'ข้อมูลจำลอง (MOCK)' : 'ผู้รับการประเมินที่คุณได้รับมอบหมาย'">
    <UAlert v-if="assignments.error" color="error" variant="soft" :description="assignments.error" />
    <TableCard :rows="assignments.rows" :columns="columns" :loading="assignments.loading" empty-text="ยังไม่มีการมอบหมาย">
      <template #com_status="{ row, value }"><span :class="statusBadge(row.com_status)">{{ value }}</span></template>
      <template #action="{ row }">
        <UButton label="ประเมิน" size="xs" variant="outline" color="neutral" @click="current = row" />
      </template>
    </TableCard>

    <UModal :open="!!current" :title="current ? personName(current, 'evaluatee') : ''" :description="current ? `${current.evaluation_title} · ${current.position}` : ''"
      :ui="{ content: 'sm:max-w-6xl', body: 'bg-[#f7f8fa]' }" @update:open="v => { if (!v) current = null }">
      <template #body>
        <AssessmentBoard v-if="current" :assign-id="current.id" mode="com" :mock="MOCK_EVALUATOR" :start="current.start_date" :end="current.end_date" @changed="assignments.load" />
      </template>
    </UModal>
  </PageShell>
</template>
