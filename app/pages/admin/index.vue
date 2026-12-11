<script setup>
definePageMeta({ layout: 'dashboard' })

const users = useList(userApi.list)
const evaluations = useList(evaluationApi.list)
const assignments = useList(assignmentApi.list)
onMounted(() => {
  users.load()
  evaluations.load()
  assignments.load()
})

// ตัวเลขสรุป
const countRole = role => users.rows.filter(u => u.role === role).length
const stats = computed(() => [
  { label: 'ผู้รับการประเมิน', icon: 'i-lucide-users-round', value: countRole('evaluatee') },
  { label: 'กรรมการผู้ประเมิน', icon: 'i-lucide-user-check', value: countRole('evaluator') },
  { label: 'หัวข้อการประเมิน', icon: 'i-lucide-clipboard-check', value: evaluations.rows.length },
])

// ความคืบหน้า แยกประเมินตนเอง / กรรมการ
const statuses = ['completed', 'in_progress', null]
const barColor = { completed: 'bg-emerald-500', in_progress: 'bg-blue-500', null: 'bg-gray-300' }
const progress = computed(() => {
  const total = assignments.rows.length
  return [
    { label: 'ประเมินตนเอง', key: 'self_status', toLabel: statusLabel },
    { label: 'การประเมินของกรรมการ', key: 'com_status', toLabel: comStatusLabel },
  ].map(group => ({
    ...group,
    items: statuses.map(status => {
      const count = assignments.rows.filter(a => (a[group.key] ?? null) === status).length
      return { status, label: group.toLabel(status), count, percent: total ? Math.round(count / total * 100) : 0 }
    }),
  }))
})

// งานของกรรมการแต่ละคน
const workload = computed(() => {
  const byEvaluator = {}
  for (const a of assignments.rows) {
    byEvaluator[a.evaluator_id] ??= { id: a.evaluator_id, name: personName(a, 'evaluator'), assigned: 0, done: 0 }
    byEvaluator[a.evaluator_id].assigned++
    if (a.com_status === 'completed') byEvaluator[a.evaluator_id].done++
  }
  return Object.values(byEvaluator)
})
const columns = [
  { key: 'name', label: 'กรรมการผู้ประเมิน' },
  { key: 'assigned', label: 'ได้รับมอบหมาย' },
  { key: 'done', label: 'ยืนยันผลแล้ว' },
  { key: 'progress', label: 'ความคืบหน้า', value: row => Math.round(row.done / row.assigned * 100) + '%' },
]
</script>

<template>
  <PageShell title="ภาพรวม">
    <template #actions>
      <UButton label="เพิ่มหัวข้อการประเมิน" icon="i-lucide-plus" to="/admin/evaluations" />
    </template>

    <UAlert v-if="users.error || evaluations.error || assignments.error" color="error" variant="soft"
      :description="users.error || evaluations.error || assignments.error" />

    <section class="grid gap-4 md:grid-cols-3">
      <div v-for="s in stats" :key="s.label" class="card p-4">
        <div class="flex items-center gap-2">
          <UIcon :name="s.icon" class="size-4 text-gray-600" />
          <span class="subtitle">{{ s.label }}</span>
        </div>
        <p class="big-number">{{ s.value }}</p>
      </div>
    </section>

    <div class="grid gap-4 lg:grid-cols-3">
      <TableCard class="lg:col-span-2" :rows="workload" :columns="columns" :loading="assignments.loading" empty-text="ยังไม่มีการมอบหมาย">
        <template #top>
          <div class="flex items-center justify-between px-4 pt-3">
            <h2 class="subtitle">งานของกรรมการแต่ละคน</h2>
            <UButton label="มอบหมายกรรมการ" variant="outline" size="xs" to="/admin/assignments" />
          </div>
        </template>
        <template #progress="{ value }">
          <div class="flex items-center gap-2">
            <UProgress :model-value="parseInt(value)" size="sm" class="w-24" />
            <span class="muted">{{ value }}</span>
          </div>
        </template>
      </TableCard>

      <section class="card space-y-5 p-4">
        <div>
          <h2 class="subtitle">ความคืบหน้าการประเมิน</h2>
          <p class="muted">ทั้งหมด {{ assignments.rows.length }} รายการ</p>
        </div>
        <div v-for="group in progress" :key="group.key" class="space-y-3">
          <p class="text-xs font-medium text-gray-700">{{ group.label }}</p>
          <div v-for="item in group.items" :key="item.label" class="space-y-1">
            <div class="flex justify-between text-xs">
              <span class="text-gray-600">{{ item.label }}</span>
              <span>{{ item.count }} <span class="muted">({{ item.percent }}%)</span></span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-gray-100">
              <div class="h-full rounded-full" :class="barColor[item.status]" :style="{ width: item.percent + '%' }" />
            </div>
          </div>
        </div>
      </section>
    </div>
  </PageShell>
</template>
