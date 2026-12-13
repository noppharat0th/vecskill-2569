<script setup>
definePageMeta({ layout: 'dashboard' })

const assignments = ref([])
const evalId = ref()

onMounted(async () => {
  assignments.value = await api('GET', '/assignments')
  if (assignments.value.length) evalId.value = assignments.value[0].eval_id
})

const evalOptions = computed(() => {
  const list = []
  for (const a of assignments.value) {
    if (!list.some(x => x.value === a.eval_id)) list.push({ label: a.evaluation_title, value: a.eval_id })
  }
  return list
})
const mine = computed(() => assignments.value.filter(a => a.eval_id === evalId.value))

function print() {
  window.print()
}
</script>

<template>
  <PageShell title="การประเมินของฉัน" :description="mine.length ? dateText(mine[0].start_date) + ' – ' + dateText(mine[0].end_date) : ''">
    <template #actions>
      <USelect v-model="evalId" :items="evalOptions" placeholder="ยังไม่มีหัวข้อการประเมิน" class="w-72 print:hidden" />
      <UButton label="ส่งออก PDF" icon="i-lucide-file-down" class="print:hidden" @click="print" />
    </template>

    <UAlert v-if="!assignments.length" color="neutral" variant="soft" description="ยังไม่มีการประเมินสำหรับคุณ" />

    <div v-if="mine.length" class="card flex flex-wrap gap-4 p-4 text-sm">
      <span v-for="a in mine" :key="a.id">
        {{ personName(a, 'evaluator') }} <span class="muted">({{ a.position }})</span>
        <span class="ml-1" :class="statusClass(a.com_status)">{{ statusText(a.com_status) }}</span>
      </span>
    </div>

    <AssessmentBoard v-if="mine.length" :assign-id="mine[0].id" mode="self" :start="mine[0].start_date" :end="mine[0].end_date" />
  </PageShell>
</template>
