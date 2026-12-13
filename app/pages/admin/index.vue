<script setup>
import { selfStatusText } from '~/utils/helpers'
definePageMeta({ layout: 'dashboard' })

const users = ref([])
const evaluations = ref([])
const assignments = ref([])

onMounted(async () => {
  users.value = await api('GET', '/users')
  evaluations.value = await api('GET', '/evaluations')
  assignments.value = await api('GET', '/assignments')
})

const stats = computed(() => [
  { label: 'ผู้รับการประเมิน', icon: 'i-lucide-users-round', value: users.value.filter(u => u.role === 'evaluatee').length },
  { label: 'กรรมการผู้ประเมิน', icon: 'i-lucide-user-check', value: users.value.filter(u => u.role === 'evaluator').length },
  { label: 'หัวข้อการประเมิน', icon: 'i-lucide-clipboard-check', value: evaluations.value.length },
])

const barColor = { completed: 'bg-emerald-500', in_progress: 'bg-orange-500', null: 'bg-gray-300' }

function countBy(key, status, label) {
  const count = assignments.value.filter(a => (a[key] || null) === status).length
  const total = assignments.value.length
  return { status, label, count, percent: total ? Math.round(count / total * 100) : 0 }
}

const progress = computed(() => [
  { key: 'self', label: 'ประเมินตนเอง', items: [null, 'in_progress', 'completed'].map(s => countBy('self_status', s, selfStatusText(s))) },
  { key: 'com', label: 'การประเมินของกรรมการ', items: [null, 'in_progress', 'completed'].map(s => countBy('com_status', s, statusText(s))) },
])

const workload = computed(() => {
  const list = {}
  for (const a of assignments.value) {
    if (!list[a.evaluator_id]) list[a.evaluator_id] = { id: a.evaluator_id, name: personName(a, 'evaluator'), assigned: 0, done: 0 }
    list[a.evaluator_id].assigned++
    if (a.com_status === 'completed') list[a.evaluator_id].done++
  }
  return Object.values(list)
})

const columns = [
  { key: 'name', label: 'กรรมการผู้ประเมิน' },
  { key: 'assigned', label: 'ได้รับมอบหมาย' },
  { key: 'done', label: 'ยืนยันผลแล้ว' },
  { key: 'progress', label: 'ความคืบหน้า', value: r => Math.round(r.done / r.assigned * 100) + '%' },
]
</script>

<template>
  <PageShell title="ภาพรวม">

    <section class="grid gap-4 md:grid-cols-3">
      <div v-for="s in stats" :key="s.label" class="card p-4">
        <div class="flex items-center gap-2">
          <UIcon :name="s.icon" class="size-4 text-gray-600" />
          <span class="text-sm text-gray-600">{{ s.label }}</span>
        </div>
        <p class="big-number">{{ s.value }}</p>
      </div>
    </section>

    <div class="grid gap-4 lg:grid-cols-3">
      <TableCard class="lg:col-span-2" :rows="workload" :columns="columns" empty-text="ยังไม่มีการมอบหมาย">
        <template #top>
          <div class="flex items-center justify-between px-4 pt-3">
            <h2 class="subtitle">งานของกรรมการแต่ละคน</h2>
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
          <p class="muted">ทั้งหมด {{ assignments.length }} รายการ</p>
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
