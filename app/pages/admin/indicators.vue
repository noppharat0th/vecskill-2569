<script setup>
import { ask } from '~/utils/api'
import { rowMenu } from '~/utils/helpers'
definePageMeta({ layout: 'dashboard' })

const evaluations = ref([])
const evalId = ref()
const indicators = ref([])
const open = ref(false)
const form = ref({})

onMounted(async () => {
  evaluations.value = await api('GET', '/evaluations')
  if (evaluations.value.length) evalId.value = evaluations.value[0].id
})

async function load() {
  indicators.value = await api('GET', '/evaluations/' + evalId.value + '/indicators')
}
watch(evalId, load)

const evalOptions = computed(() => evaluations.value.map(e => ({ label: e.title, value: e.id })))
const types = [
  { label: 'สเกลคะแนน 1–4', value: 'score' },
  { label: 'มี / ไม่มี', value: 'boolean' },
]
const fileTypes = [
  { label: 'แนบไฟล์ (PDF/รูปภาพ)', value: 'file' },
  { label: 'ลิงก์ URL', value: 'url' },
]
const levels = [
  '1 = ปฏิบัติได้ต่ำกว่าระดับที่คาดหวังมาก',
  '2 = ปฏิบัติได้ต่ำกว่าระดับที่คาดหวัง',
  '3 = ปฏิบัติได้ตามระดับที่คาดหวัง',
  '4 = ปฏิบัติได้สูงกว่าระดับที่คาดหวัง',
]

const columns = [
  { key: 'name', label: 'ตัวชี้วัด', wrap: true },
  { key: 'description', label: 'รายละเอียด', wrap: true },
  { key: 'weight', label: 'น้ำหนัก' },
  { key: 'type', label: 'รูปแบบการประเมิน' },
  { key: 'type_file', label: 'หลักฐาน', value: r => r.type_file === 'file' ? 'แนบไฟล์ (PDF/รูปภาพ)' : 'ลิงก์ URL' },
  { key: 'action', label: '' },
]

function add() {
  form.value = { eval_id: evalId.value, weight: 1, type: 'score', type_file: 'file' }
  open.value = true
}

function edit(row) {
  form.value = { ...row }
  open.value = true
}

async function save() {
  if (form.value.id) await api('PUT', '/indicators/' + form.value.id, form.value)
  else await api('POST', '/indicators', form.value)
  open.value = false
  notify('บันทึกแล้ว')
  load()
}

async function remove(row) {
  if (!await ask()) return
  await api('DELETE', '/indicators/' + row.id)
  notify('ลบแล้ว')
  load()
}
</script>

<template>
  <PageShell title="ตัวชี้วัด">
    <template #actions>
      <UButton label="เพิ่มตัวชี้วัด" icon="i-lucide-plus" :disabled="!evalId" @click="add" />
    </template>

    <div class="card p-4">
      <UFormField label="หัวข้อการประเมิน">
        <USelect v-model="evalId" :items="evalOptions" placeholder="กรุณาเพิ่มหัวข้อการประเมินก่อน" />
      </UFormField>
    </div>

    <TableCard :rows="indicators" :columns="columns">
      <template #type="{ row }">
        <span :class="row.type === 'score' ? 'badge-primary' : 'badge-gray'">{{ row.type === 'score' ? 'สเกลคะแนน 1–4' : 'มี / ไม่มี' }}</span>
      </template>
      <template #action="{ row }">
        <UDropdownMenu :items="rowMenu(() => edit(row), () => remove(row))">
          <UButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" />
        </UDropdownMenu>
      </template>
    </TableCard>

    <FormModal v-model:open="open" :title="form.id ? 'แก้ไขตัวชี้วัด' : 'เพิ่มตัวชี้วัด'" @submit="save">
      <UFormField label="ชื่อตัวชี้วัด" class="sm:col-span-2"><UInput v-model="form.name" required /></UFormField>
      <UFormField label="รายละเอียด" class="sm:col-span-2"><UTextarea v-model="form.description" required /></UFormField>
      <UFormField label="น้ำหนัก"><UInput v-model="form.weight" type="number" min="1" required /></UFormField>
      <UFormField label="หลักฐาน"><USelect v-model="form.type_file" :items="fileTypes" /></UFormField>
      <UFormField label="รูปแบบการประเมิน" class="sm:col-span-2"><USelect v-model="form.type" :items="types" :disabled="!!form.id" /></UFormField>
      <div v-if="form.type === 'score'" class="space-y-1 sm:col-span-2">
        <p v-for="l in levels" :key="l" class="text-xs">{{ l }}</p>
      </div>
    </FormModal>
  </PageShell>
</template>
