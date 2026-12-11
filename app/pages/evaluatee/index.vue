<script setup>
definePageMeta({ layout: 'dashboard' })

// ผู้รับการประเมิน 1 คน อาจมีกรรมการหลายคนในหัวข้อเดียว -> เลือกตามหัวข้อการประเมิน
const assignments = useList(() => assignmentApi.list())
const evalId = ref('')

const evaluationOptions = computed(() => {
  const topics = new Map(assignments.rows.map(a => [String(a.eval_id), a.evaluation_title]))
  return [...topics].map(([value, label]) => ({ value, label }))
})
const mine = computed(() => assignments.rows.filter(a => String(a.eval_id) === evalId.value))
const assignId = computed(() => mine.value[0]?.id ?? '')
const current = computed(() => mine.value[0])

onMounted(async () => {
  await assignments.load()
  evalId.value ||= evaluationOptions.value[0]?.value || ''
})

const exportPdf = () => window.print()
</script>

<template>
  <PageShell title="การประเมินของฉัน" :description="current ? `${dateLabel(current.start_date)} – ${dateLabel(current.end_date)}` : ''">
    <template #actions>
      <USelect v-model="evalId" :items="evaluationOptions" placeholder="ยังไม่มีหัวข้อการประเมิน" class="w-72 print:hidden" />
      <UButton label="ส่งออก PDF" icon="i-lucide-file-down" class="print:hidden" @click="exportPdf" />
    </template>

    <UAlert v-if="assignments.error" color="error" variant="soft" :description="assignments.error" />
    <UAlert v-else-if="!assignments.loading && !assignments.rows.length" color="neutral" variant="soft" description="ยังไม่มีการประเมินสำหรับคุณ" />

    <!-- กรรมการที่ประเมินเรา -->
    <div v-if="mine.length" class="card flex flex-wrap gap-4 p-4 text-sm">
      <span v-for="a in mine" :key="a.id">
        {{ personName(a, 'evaluator') }} <span class="muted">({{ a.position }})</span>
        <span class="ml-1" :class="statusBadge(a.com_status)">{{ comStatusLabel(a.com_status) }}</span>
      </span>
    </div>

    <AssessmentBoard :assign-id="assignId" mode="self" @changed="assignments.load" />
  </PageShell>
</template>
