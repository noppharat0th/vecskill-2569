<script setup>
definePageMeta({ layout: 'dashboard' })

const { user } = useAuth()
const users = useList(userApi.list)
const evaluations = useList(evaluationApi.list)
const assignments = useList(assignmentApi.list)
onMounted(() => {
  users.load()
  evaluations.load()
  assignments.load()
})

// Stat cards: counts are real, change and trend line are mock
const countRole = role => users.rows.filter(u => u.role === role).length
const stats = computed(() => [
  { label: 'Evaluatees', icon: 'i-lucide-users-round', value: countRole('evaluatee'), change: '+12%', up: true, trend: [3, 5, 4, 6, 5, 8, 7, 9] },
  { label: 'Evaluators', icon: 'i-lucide-user-check', value: countRole('evaluator'), change: '+5%', up: true, trend: [4, 4, 5, 4, 6, 5, 7, 8] },
  { label: 'Evaluations', icon: 'i-lucide-clipboard-check', value: evaluations.rows.length, change: '-2', up: false, trend: [8, 7, 8, 6, 7, 5, 6, 4] },
])

// Numbers -> SVG polyline points (viewBox 64 x 24)
function sparkline(values) {
  const max = Math.max(...values)
  const min = Math.min(...values)
  return values.map((v, i) => `${(i / (values.length - 1)) * 64},${22 - ((v - min) / (max - min || 1)) * 20}`).join(' ')
}

// Bar chart: assessments submitted per month (mock)
const months = [
  { label: 'Jun', value: 18 },
  { label: 'Jul', value: 32 },
  { label: 'Aug', value: 45 },
  { label: 'Sep', value: 28 },
  { label: 'Oct', value: 52 },
  { label: 'Nov', value: 64 },
  { label: 'Dec', value: 38 },
]
const maxMonth = Math.max(...months.map(m => m.value))
const avgMonth = Math.round(months.reduce((sum, m) => sum + m.value, 0) / months.length)
const active = ref(5)
const barHeight = m => (m.value / maxMonth) * 100 + '%'

// Assessment progress by status (real assignments)
const statusOf = s => s === 'completed' ? 'Completed' : s === 'in_progress' ? 'In progress' : 'Not started'
const progress = computed(() => {
  const total = assignments.rows.length
  return [
    { label: 'Self-assessment', key: 'self_status' },
    { label: 'Evaluator scoring', key: 'com_status' },
  ].map(group => ({
    ...group,
    items: ['Completed', 'In progress', 'Not started'].map(label => {
      const count = assignments.rows.filter(a => statusOf(a[group.key]) === label).length
      return { label, count, percent: total ? Math.round((count / total) * 100) : 0 }
    }),
  }))
})
const barColor = { 'Completed': 'bg-emerald-500', 'In progress': 'bg-blue-500', 'Not started': 'bg-gray-300' }

// Evaluator workload (real assignments grouped by evaluator)
const workload = computed(() => {
  const map = {}
  for (const a of assignments.rows) {
    const row = map[a.evaluator_id] ??= { id: a.evaluator_id, name: fullName(a.evaluator_fname, a.evaluator_lname, a.evaluator_username), assigned: 0, done: 0 }
    row.assigned++
    if (a.com_status === 'completed') row.done++
  }
  return Object.values(map)
})
const columns = [
  { key: 'name', label: 'Evaluator' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'done', label: 'Scored' },
  { key: 'progress', label: 'Progress', value: row => Math.round((row.done / row.assigned) * 100) + '%' },
]
</script>

<template>
  <PageShell title="Overview" :description="``">
    <template #actions>
      <UButton label="Create evaluation" icon="i-lucide-plus" to="/admin/evaluations" />
    </template>

    <UAlert v-if="users.error || evaluations.error || assignments.error" color="error" variant="soft"
      :description="users.error || evaluations.error || assignments.error" />

    <!-- Stat cards -->
    <section class="grid gap-4 md:grid-cols-3">
      <div v-for="s in stats" :key="s.label" class="card p-4">
        <div class="flex items-center gap-2 border-b border-dashed border-gray-200 pb-3">
          <span class="flex size-8 items-center justify-center rounded-lg border border-gray-200">
            <UIcon :name="s.icon" class="size-4 text-gray-600" />
          </span>
          <span class="subtitle">{{ s.label }}</span>
        </div>
        <div class="flex items-end justify-between">
          <div>
            <p class="big-number">{{ s.value }}</p>
            <p class="muted mt-1">
              <span class="font-medium" :class="s.up ? 'text-emerald-600' : 'text-red-500'">{{ s.change }}</span>
              vs last month
            </p>
          </div>
          <svg viewBox="0 0 64 24" class="h-8 w-20" fill="none">
            <polyline :points="sparkline(s.trend)" stroke-width="1.5" stroke-linejoin="round"
              :stroke="s.up ? '#059669' : '#ef4444'" />
          </svg>
        </div>
      </div>
    </section>

    <div class="grid gap-4 lg:grid-cols-3">
      <div class="space-y-4 lg:col-span-2">
        <!-- Bar chart -->
        <section class="card p-4">
          <div class="flex items-start justify-between">
            <div>
              <h2 class="subtitle">Assessments submitted</h2>
              <p class="muted mt-2">Avg per month</p>
              <p class="text-xl font-semibold text-gray-900">
                {{ avgMonth }} <span class="badge-green ml-1">+18%</span>
              </p>
            </div>
            <span class="badge-gray">Last 7 months</span>
          </div>

          <div class="mt-4 flex gap-3">
            <button v-for="(m, i) in months" :key="m.label" type="button"
              class="flex flex-1 flex-col items-center gap-2" @mouseenter="active = i" @focus="active = i">
              <div class="relative flex h-44 w-full items-end justify-center">
                <span v-if="active === i"
                  class="absolute z-10 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-[11px] text-white"
                  :style="{ bottom: `calc(${barHeight(m)} + 6px)` }">
                  {{ m.label }} · {{ m.value }}
                </span>
                <span class="w-full max-w-10 rounded-md border transition-colors"
                  :class="active === i ? 'border-gray-900 bg-gray-800' : 'border-gray-200 bg-gray-100'"
                  :style="{ height: barHeight(m) }" />
              </div>
              <span class="muted">{{ m.label }}</span>
            </button>
          </div>
        </section>

        <!-- Evaluator workload -->
        <TableCard :rows="workload" :columns="columns" :loading="assignments.loading" label="evaluators"
          empty-text="No assignments yet.">
          <template #top>
            <div class="flex items-center justify-between px-4 pt-3">
              <h2 class="subtitle">Evaluator workload</h2>
              <UButton label="Assignments" color="neutral" variant="outline" size="xs" to="/admin/assignments" />
            </div>
          </template>
          <template #progress="{ row, value }">
            <div class="flex items-center gap-2">
              <div class="h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                <div class="h-full rounded-full bg-emerald-500" :style="{ width: value }" />
              </div>
              <span class="muted">{{ value }}</span>
            </div>
          </template>
        </TableCard>
      </div>

      <!-- Assessment progress -->
      <section class="card space-y-5 p-4">
        <div class="border-b border-gray-100 pb-3">
          <h2 class="subtitle">Assessment progress</h2>
          <p class="muted">{{ assignments.rows.length }} assignments in total</p>
        </div>
        <div v-for="group in progress" :key="group.key" class="space-y-3">
          <p class="text-xs font-medium text-gray-700">{{ group.label }}</p>
          <div v-for="item in group.items" :key="item.label" class="space-y-1">
            <div class="flex justify-between text-xs">
              <span class="text-gray-600">{{ item.label }}</span>
              <span class="text-gray-900">{{ item.count }} <span class="muted">({{ item.percent }}%)</span></span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-gray-100">
              <div class="h-full rounded-full" :class="barColor[item.label]" :style="{ width: item.percent + '%' }" />
            </div>
          </div>
        </div>
      </section>
    </div>
  </PageShell>
</template>
