<script setup>
definePageMeta({ layout: 'dashboard' })

// MOCK_EVALUATOR (app/utils/mock.ts) = true -> ใช้ mock data ไม่เรียก API
const assignments = useList(() => MOCK_EVALUATOR ? mockEvaluator.list() : assignmentApi.list())
const assignId = ref('')
onMounted(assignments.load)

const columns = [
  { key: 'evaluatee', label: 'ผู้รับการประเมิน', value: r => personName(r, 'evaluatee') },
  { key: 'evaluation_title', label: 'หัวข้อการประเมิน' },
  { key: 'position', label: 'บทบาทของฉัน' },
  { key: 'self_progress', label: 'ประเมินตนเอง', value: r => (r.self_progress ?? 0) + '%' },
  { key: 'com_status', label: 'การประเมินของฉัน', value: r => comStatusLabel(r.com_status) },
  { key: 'action', label: '' },
]

const current = computed(() => assignments.rows.find(a => String(a.id) === assignId.value))

function back() {
  assignId.value = ''
  assignments.load()
}
</script>

<template>
  <PageShell v-if="!current" title="รายชื่อที่ต้องประเมิน" :description="MOCK_EVALUATOR ? 'ข้อมูลจำลอง (MOCK)' : 'ผู้รับการประเมินที่คุณได้รับมอบหมาย'">
    <UAlert v-if="assignments.error" color="error" variant="soft" :description="assignments.error" />
    <TableCard :rows="assignments.rows" :columns="columns" :loading="assignments.loading" empty-text="ยังไม่มีการมอบหมาย">
      <template #com_status="{ row, value }"><span :class="statusBadge(row.com_status)">{{ value }}</span></template>
      <template #action="{ row }">
        <UButton label="เปิด" size="xs" icon="i-lucide-arrow-right" @click="assignId = String(row.id)" />
      </template>
    </TableCard>
  </PageShell>

  <PageShell v-else :title="personName(current, 'evaluatee')" :description="`${current.evaluation_title} · ${current.position}`">
    <template #actions>
      <UButton label="ย้อนกลับ" icon="i-lucide-arrow-left" variant="outline" class="print:hidden" @click="back" />
    </template>
    <AssessmentBoard :assign-id="assignId" mode="com" :mock="MOCK_EVALUATOR" @changed="assignments.load" />
  </PageShell>
</template>
