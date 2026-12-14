<script setup>
definePageMeta({ layout: 'dashboard' })

const assignments = ref([])
const evaluations = ref([])
const users = ref([])
const filter = ref({})
const current = ref(null)

function print() {
  window.print()
}

async function load() {
  let query = '?'
  for (const key in filter.value) {
    if (filter.value[key]) query += key + '=' + filter.value[key] + '&'
  }
  assignments.value = await api('GET', '/assignments' + query)
}
watch(filter, load, { deep: true })
onMounted(async () => {
  load()
  evaluations.value = await api('GET', '/evaluations')
  users.value = await api('GET', '/users')
})

const evalOptions = computed(() => evaluations.value.map(e => ({ label: e.title, value: e.id })))
const evaluators = computed(() => users.value.filter(u => u.role === 'evaluator').map(u => ({ label: u.fname + ' ' + u.lname, value: u.id })))
const evaluatees = computed(() => users.value.filter(u => u.role === 'evaluatee').map(u => ({ label: u.fname + ' ' + u.lname, value: u.id })))

const columns = [
  { key: 'evaluatee', label: 'ผู้รับการประเมิน', value: r => personName(r, 'evaluatee') },
  { key: 'evaluator', label: 'กรรมการผู้ประเมิน', value: r => personName(r, 'evaluator') + ' (' + r.position + ')' },
  { key: 'evaluation_title', label: 'หัวข้อการประเมิน', wrap: true },
  { key: 'self_progress', label: 'บันทึกข้อมูลแล้ว', center: true },
  { key: 'self_percent', label: 'คะแนนตนเอง', value: r => r.self_percent + '%', center: true },
  { key: 'com_percent', label: 'คะแนนกรรมการ', value: r => r.com_percent + '%', center: true },
  { key: 'com_status', label: 'สถานะกรรมการ', value: r => statusText(r.com_status) },
  { key: 'action', label: '' },
]
</script>

<template>
  <PageShell title="รายงาน" description="ผลการประเมินรายกรรมการและรายผู้รับการประเมิน">
    <TableCard :rows="assignments" :columns="columns">
      <template #top>
        <div class="grid gap-2 border-b border-gray-100 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <USelect v-model="filter.eval_id" :items="evalOptions" placeholder="ทุกหัวข้อการประเมิน" />
          <USelect v-model="filter.evaluator_id" :items="evaluators" placeholder="กรรมการทุกคน" />
          <USelect v-model="filter.evaluatee_id" :items="evaluatees" placeholder="ผู้รับการประเมินทุกคน" />
          <UButton label="ล้าง" icon="i-lucide-x" color="neutral" variant="ghost" @click="filter = {}" />
        </div>
      </template>
      <template #self_progress="{ row }">
        <div class="flex items-center justify-center gap-2">
          <UProgress :model-value="row.self_progress" size="xs" class="w-16" />
          <span>{{ row.self_progress }}%</span>
        </div>
      </template>
      <template #com_status="{ row }">
        <span :class="statusClass(row.com_status)">{{ statusText(row.com_status) }}</span>
      </template>
      <template #action="{ row }">
        <UButton label="ดูรายงาน" color="neutral" variant="outline" @click="current = row" />
      </template>
    </TableCard>

    <UModal :open="!!current" :title="'รายงานผลการประเมิน: ' + (current ? personName(current, 'evaluatee') : '')"
      :description="current ? current.evaluation_title + ' · กรรมการ ' + personName(current, 'evaluator') + ' (' + current.position + ')' : ''"
      :ui="{ content: 'sm:max-w-6xl', body: 'bg-[#f7f8fa]', footer: 'print:hidden', close: 'print:hidden' }" @update:open="current = null">
      <template #body>
        <AssessmentBoard v-if="current" :assign-id="current.id" mode="view" />
      </template>
      <template #footer>
        <UButton label="พิมพ์" icon="i-lucide-printer" color="neutral" variant="outline" class="ml-auto" @click="print()" />
      </template>
    </UModal>
  </PageShell>
</template>
