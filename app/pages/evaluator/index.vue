<script setup>
definePageMeta({ layout: 'dashboard' })

const assignments = ref([])
const current = ref(null)

async function load() {
  assignments.value = await api('GET', '/assignments')
}
onMounted(load)

const columns = [
  { key: 'evaluatee', label: 'ผู้รับการประเมิน', value: r => personName(r, 'evaluatee') },
  { key: 'evaluation_title', label: 'หัวข้อการประเมิน', wrap: true },
  { key: 'position', label: 'บทบาทของฉัน' },
  { key: 'self_progress', label: 'ประเมินตนเอง', value: r => r.self_progress + '%' },
  { key: 'com_status', label: 'การประเมินของฉัน', value: r => statusText(r.com_status) },
  { key: 'action', label: '' },
]
</script>

<template>
  <PageShell title="รายชื่อที่ต้องประเมิน" description="ผู้รับการประเมินที่คุณได้รับมอบหมาย">
    <TableCard :rows="assignments" :columns="columns">
      <template #com_status="{ row }">
        <span :class="statusClass(row.com_status)">{{ statusText(row.com_status) }}</span>
      </template>
      <template #action="{ row }">
        <UButton label="ประเมิน" color="neutral" variant="outline" @click="current = row" />
      </template>
    </TableCard>

    <UModal :open="!!current" :title="current ? personName(current, 'evaluatee') : ''" :description="current ? current.evaluation_title + ' · ' + current.position : ''"
      :ui="{ content: 'sm:max-w-6xl', body: 'bg-[#f7f8fa]' }" @update:open="current = null">
      <template #body>
        <AssessmentBoard v-if="current" :assign-id="current.id" mode="com" :start="current.start_date" :end="current.end_date" @changed="load" />
      </template>
    </UModal>
  </PageShell>
</template>
