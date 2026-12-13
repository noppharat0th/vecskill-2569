<script setup>
import { ask } from '~/utils/api'
import { rowMenu } from '~/utils/helpers'
definePageMeta({ layout: 'dashboard' })

const evaluations = ref([])
const open = ref(false)
const form = ref({})

async function load() {
  evaluations.value = await api('GET', '/evaluations')
}
onMounted(load)

const columns = [
  { key: 'title', label: 'หัวข้อการประเมิน', wrap: true },
  { key: 'period', label: 'ช่วงเวลาการประเมิน', value: r => dateText(r.start_date) + ' – ' + dateText(r.end_date) },
  { key: 'action', label: '' },
]

function add() {
  form.value = {}
  open.value = true
}

function edit(row) {
  form.value = { id: row.id, title: row.title, start_date: dateInput(row.start_date), end_date: dateInput(row.end_date) }
  open.value = true
}

async function save() {
  if (form.value.id) await api('PUT', '/evaluations/' + form.value.id, form.value)
  else await api('POST', '/evaluations', form.value)
  open.value = false
  notify('บันทึกแล้ว')
  load()
}

async function remove(row) {
  if (!await ask()) return
  await api('DELETE', '/evaluations/' + row.id)
  notify('ลบแล้ว')
  load()
}
</script>

<template>
  <PageShell title="หัวข้อการประเมิน">
    <template #actions>
      <UButton label="เพิ่มหัวข้อการประเมิน" icon="i-lucide-plus" @click="add" />
    </template>

    <TableCard :rows="evaluations" :columns="columns">
      <template #action="{ row }">
        <UDropdownMenu :items="rowMenu(() => edit(row), () => remove(row))">
          <UButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" />
        </UDropdownMenu>
      </template>
    </TableCard>

    <FormModal v-model:open="open" :title="form.id ? 'แก้ไขหัวข้อการประเมิน' : 'เพิ่มหัวข้อการประเมิน'" @submit="save">
      <UFormField label="หัวข้อการประเมิน" class="sm:col-span-2"><UInput v-model="form.title" required /></UFormField>
      <UFormField label="วันเริ่มต้น"><UInput v-model="form.start_date" type="date" required /></UFormField>
      <UFormField label="วันสิ้นสุด"><UInput v-model="form.end_date" type="date" :min="form.start_date" required /></UFormField>
    </FormModal>
  </PageShell>
</template>
