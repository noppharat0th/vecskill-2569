<script setup>
import { ask } from '~/utils/api'
import { rowMenu } from '~/utils/helpers'
definePageMeta({ layout: 'dashboard' })

const assignments = ref([])
const evaluations = ref([])
const users = ref([])
const evalFilter = ref()
const open = ref(false)
const form = ref({})

async function load() {
  assignments.value = await api('GET', '/assignments' + (evalFilter.value ? '?eval_id=' + evalFilter.value : ''))
}
watch(evalFilter, load)
onMounted(async () => {
  load()
  evaluations.value = await api('GET', '/evaluations')
  users.value = await api('GET', '/users')
})

const evalOptions = computed(() => evaluations.value.map(e => ({ label: e.title, value: e.id })))
const evaluators = computed(() => users.value.filter(u => u.role === 'evaluator').map(u => ({ label: u.fname + ' ' + u.lname, value: u.id })))
const evaluatees = computed(() => users.value.filter(u => u.role === 'evaluatee').map(u => ({ label: u.fname + ' ' + u.lname, value: u.id })))
const positions = ['ประธาน', 'กรรมการร่วม', 'กรรมการ', 'เลขานุการ']

const columns = [
  { key: 'evaluation_title', label: 'หัวข้อการประเมิน', wrap: true },
  { key: 'evaluator', label: 'กรรมการผู้ประเมิน', value: r => personName(r, 'evaluator') },
  { key: 'evaluatee', label: 'ผู้รับการประเมิน', value: r => personName(r, 'evaluatee') },
  { key: 'position', label: 'บทบาท' },
  { key: 'self_progress', label: 'บันทึกตนเองแล้ว', value: r => r.self_progress + '%' },
  { key: 'com_status', label: 'สถานะกรรมการ', value: r => statusText(r.com_status) },
  { key: 'action', label: '' },
]

function add() {
  form.value = { position: 'กรรมการ' }
  open.value = true
}

function edit(row) {
  form.value = { id: row.id, eval_id: row.eval_id, evaluator_id: row.evaluator_id, evaluatee_id: row.evaluatee_id, position: row.position }
  open.value = true
}

async function save() {
  if (form.value.id) await api('PUT', '/assignments/' + form.value.id, form.value)
  else await api('POST', '/assignments', form.value)
  open.value = false
  notify('บันทึกแล้ว')
  load()
}

async function remove(row) {
  if (!await ask()) return
  await api('DELETE', '/assignments/' + row.id)
  notify('ลบแล้ว')
  load()
}
</script>

<template>
  <PageShell title="มอบหมายกรรมการ">
    <template #actions>
      <UButton label="มอบหมายกรรมการ" icon="i-lucide-plus" @click="add" />
    </template>

    <TableCard :rows="assignments" :columns="columns">
      <template #filters>
        <USelect v-model="evalFilter" :items="evalOptions" placeholder="ทุกหัวข้อการประเมิน" class="w-56" />
        <UButton v-if="evalFilter" icon="i-lucide-x" color="neutral" variant="ghost" @click="evalFilter = undefined" />
      </template>
      <template #com_status="{ row, value }">
        <span :class="statusClass(row.com_status)">{{ value }}</span>
      </template>
      <template #action="{ row }">
        <UDropdownMenu :items="rowMenu(() => edit(row), () => remove(row))">
          <UButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" />
        </UDropdownMenu>
      </template>
    </TableCard>

    <FormModal v-model:open="open" :title="form.id ? 'แก้ไขการมอบหมาย' : 'มอบหมายกรรมการ'" @submit="save">
      <UFormField label="หัวข้อการประเมิน" class="sm:col-span-2"><USelect v-model="form.eval_id" :items="evalOptions" placeholder="เลือกหัวข้อการประเมิน" /></UFormField>
      <UFormField label="กรรมการผู้ประเมิน"><USelect v-model="form.evaluator_id" :items="evaluators" placeholder="เลือกกรรมการ" /></UFormField>
      <UFormField label="ผู้รับการประเมิน"><USelect v-model="form.evaluatee_id" :items="evaluatees" placeholder="เลือกผู้รับการประเมิน" /></UFormField>
      <UFormField label="บทบาท" class="sm:col-span-2"><USelect v-model="form.position" :items="positions" /></UFormField>
    </FormModal>
  </PageShell>
</template>
