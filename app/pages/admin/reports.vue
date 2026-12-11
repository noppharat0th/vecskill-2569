<script setup>
definePageMeta({ layout: 'dashboard' })

// รายงาน: สรุปรายกรรมการ / รายผู้รับการประเมิน (5.1.10 – 5.1.13)
const filters = reactive({ eval_id: undefined, evaluator_id: undefined, evaluatee_id: undefined })
const evaluations = useList(evaluationApi.list)
const users = useList(userApi.list)
const assignments = useList(() => assignmentApi.list({ ...filters }))
const assignId = ref('')

onMounted(() => {
  evaluations.load()
  users.load()
  assignments.load()
})
watch(filters, () => {
  assignId.value = ''
  assignments.load()
})

const evaluationOptions = computed(() => evaluations.rows.map(e => ({ label: e.title, value: e.id })))
const userOptions = role => users.rows.filter(u => u.role === role).map(u => ({ label: fullName(u.fname, u.lname, u.username), value: u.id }))

const columns = [
  { key: 'evaluation_title', label: 'หัวข้อการประเมิน' },
  { key: 'evaluatee', label: 'ผู้รับการประเมิน', value: r => personName(r, 'evaluatee') },
  { key: 'evaluator', label: 'กรรมการผู้ประเมิน', value: r => personName(r, 'evaluator') },
  { key: 'position', label: 'บทบาท' },
  { key: 'self_progress', label: 'บันทึกตนเองแล้ว', value: r => r.self_progress + '%' },
  { key: 'self_percent', label: 'คะแนนประเมินตนเอง', value: r => r.self_percent + '%' },
  { key: 'com_percent', label: 'คะแนนจากกรรมการ', value: r => r.com_percent + '%' },
  { key: 'com_status', label: 'สถานะ', value: r => comStatusLabel(r.com_status) },
  { key: 'action', label: '' },
]

// ค่าเฉลี่ยของรายการที่กรองอยู่
const average = key => assignments.rows.length
  ? Math.round(assignments.rows.reduce((sum, r) => sum + Number(r[key]), 0) / assignments.rows.length)
  : 0

const current = computed(() => assignments.rows.find(a => String(a.id) === assignId.value))
const print = () => window.print()
</script>

<template>
  <PageShell title="รายงาน" :description="current ? `${current.evaluation_title} · ${personName(current, 'evaluatee')} ← ${personName(current, 'evaluator')} (${current.position})` : 'ผลการประเมินรายกรรมการและรายผู้รับการประเมิน'">
    <template #actions>
      <UButton v-if="current" label="ย้อนกลับ" icon="i-lucide-arrow-left" variant="outline" class="print:hidden" @click="assignId = ''" />
      <UButton label="พิมพ์" icon="i-lucide-printer" class="print:hidden" @click="print" />
    </template>

    <UAlert v-if="evaluations.error || assignments.error" color="error" variant="soft" :description="evaluations.error || assignments.error" />

    <!-- รายงานรายบุคคล -->
    <AssessmentBoard v-if="current" :assign-id="assignId" mode="view" />

    <template v-else>
      <div class="card grid gap-3 p-4 sm:grid-cols-3 print:hidden">
        <USelect v-model="filters.eval_id" :items="evaluationOptions" placeholder="ทุกหัวข้อการประเมิน" />
        <USelect v-model="filters.evaluator_id" :items="userOptions('evaluator')" placeholder="กรรมการทุกคน" />
        <USelect v-model="filters.evaluatee_id" :items="userOptions('evaluatee')" placeholder="ผู้รับการประเมินทุกคน" />
      </div>

      <section class="grid gap-4 sm:grid-cols-3">
        <div class="card p-4"><p class="muted">เฉลี่ยการบันทึกข้อมูลตนเอง</p><p class="big-number">{{ average('self_progress') }}%</p></div>
        <div class="card p-4"><p class="muted">เฉลี่ยคะแนนประเมินตนเอง</p><p class="big-number">{{ average('self_percent') }}%</p></div>
        <div class="card p-4"><p class="muted">เฉลี่ยคะแนนจากกรรมการ</p><p class="big-number">{{ average('com_percent') }}%</p></div>
      </section>

      <TableCard :rows="assignments.rows" :columns="columns" :loading="assignments.loading">
        <template #com_status="{ row, value }"><span :class="statusBadge(row.com_status)">{{ value }}</span></template>
        <template #action="{ row }">
          <UButton label="ดูรายงาน" size="xs" variant="outline" class="print:hidden" @click="assignId = String(row.id)" />
        </template>
      </TableCard>
    </template>
  </PageShell>
</template>
