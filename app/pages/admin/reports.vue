<script setup>
definePageMeta({ layout: 'dashboard' })

const filters = reactive({ eval_id: undefined, evaluator_id: undefined, evaluatee_id: undefined })
const evaluations = useList(evaluationApi.list)
const users = useList(userApi.list)
const assignments = useList(() => assignmentApi.list({ ...filters }))

onMounted(() => {
  evaluations.load()
  users.load()
  assignments.load()
})
watch(filters, assignments.load)

const evaluationOptions = computed(() => evaluations.rows.map(e => ({ label: e.title, value: e.id })))
const userOptions = role => users.rows.filter(u => u.role === role).map(u => ({ label: fullName(u.fname, u.lname, u.username), value: u.id }))
const hasFilter = computed(() => Object.values(filters).some(v => v != null))
const clearFilters = () => Object.assign(filters, { eval_id: undefined, evaluator_id: undefined, evaluatee_id: undefined })

const columns = [
  { key: 'evaluatee', label: 'ผู้รับการประเมิน', value: r => personName(r, 'evaluatee') },
  { key: 'evaluator', label: 'กรรมการผู้ประเมิน', value: r => `${personName(r, 'evaluator')} (${r.position})` },
  { key: 'evaluation_title', label: 'หัวข้อการประเมิน', wrap: true },
  { key: 'self_progress', label: 'บันทึกข้อมูลแล้ว', value: r => r.self_progress + '%', center: true },
  { key: 'self_percent', label: 'คะแนนตนเอง', value: r => r.self_percent + '%', center: true },
  { key: 'com_percent', label: 'คะแนนกรรมการ', value: r => r.com_percent + '%', center: true },
  { key: 'com_status', label: 'สถานะกรรมการ', value: r => comStatusLabel(r.com_status) },
  { key: 'action', label: '' },
]

const current = ref(null)
const print = () => window.print()
</script>

<template>
  <PageShell title="รายงาน" description="ผลการประเมินรายกรรมการและรายผู้รับการประเมิน">
    <UAlert v-if="evaluations.error || assignments.error" color="error" variant="soft" :description="evaluations.error || assignments.error" />

    <TableCard :rows="assignments.rows" :columns="columns" :loading="assignments.loading">
      <template #top>
        <div class="grid gap-2 border-b border-gray-100 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <USelect v-model="filters.eval_id" :items="evaluationOptions" placeholder="ทุกหัวข้อการประเมิน" />
          <USelect v-model="filters.evaluator_id" :items="userOptions('evaluator')" placeholder="กรรมการทุกคน" />
          <USelect v-model="filters.evaluatee_id" :items="userOptions('evaluatee')" placeholder="ผู้รับการประเมินทุกคน" />
          <UButton label="ล้าง" icon="i-lucide-x" variant="ghost" color="neutral" :disabled="!hasFilter" @click="clearFilters" />
        </div>
      </template>
      <template #self_progress="{ row }">
        <div class="flex items-center justify-center gap-2">
          <UProgress :model-value="row.self_progress" size="xs" class="w-16" />
          <span>{{ row.self_progress }}%</span>
        </div>
      </template>
      <template #com_status="{ row, value }"><span :class="statusBadge(row.com_status)">{{ value }}</span></template>
      <template #action="{ row }">
        <UButton label="ดูรายงาน" size="xs" variant="outline" color="neutral" @click="current = row" />
      </template>
    </TableCard>

    <UModal :open="!!current" :title="current ? `รายงานผลการประเมิน: ${personName(current, 'evaluatee')}` : ''"
      :description="current ? `${current.evaluation_title} · กรรมการ ${personName(current, 'evaluator')} (${current.position})` : ''"
      :ui="{ content: 'sm:max-w-6xl', body: 'bg-[#f7f8fa]', footer: 'print:hidden', close: 'print:hidden' }" @update:open="v => { if (!v) current = null }">
      <template #body>
        <AssessmentBoard v-if="current" :assign-id="current.id" mode="view" />
      </template>
      <template #footer>
        <UButton label="พิมพ์" icon="i-lucide-printer" variant="outline" color="neutral" class="ml-auto" @click="print" />
      </template>
    </UModal>
  </PageShell>
</template>
