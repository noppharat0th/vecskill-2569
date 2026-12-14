<script setup>
import { ask } from '~/utils/api'
import { rowMenu } from '~/utils/helpers'
definePageMeta({ layout: 'dashboard' })

const users = ref([])
const open = ref(false)
const form = ref({})

async function load() {
  users.value = await api('GET', '/users')
}
onMounted(load)

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'ชื่อ-นามสกุล', value: r => r.fname + ' ' + r.lname },
  { key: 'username', label: 'ชื่อผู้ใช้' },
  { key: 'role', label: 'บทบาท', value: r => roleText[r.role] },
  { key: 'action', label: '' },
]
const roles = [
  { label: 'ผู้รับการประเมิน', value: 'evaluatee' },
  { label: 'กรรมการผู้ประเมิน', value: 'evaluator' },
]

function add() {
  form.value = { role: 'evaluatee' }
  open.value = true
}

function edit(row) {
  form.value = { ...row, password: '' }
  open.value = true
}

async function save() {
  if (form.value.id) await api('PUT', '/users/' + form.value.id, form.value)
  else await api('POST', '/users', form.value)
  open.value = false
  notify('บันทึกแล้ว')
  load()
}

async function resetPassword(row) {
  if (!await ask('ต้องการรีเซ็ตรหัสผ่านเป็น 1234 หรือไม่?')) return
  await api('PUT', '/auth/reset-password', { id: row.id })
  notify('รีเซ็ตรหัสผ่านแล้ว')
}

async function remove(row) {
  if (!await ask()) return
  await api('DELETE', '/users/' + row.id)
  notify('ลบแล้ว')
  load()
}
</script>

<template>
  <PageShell title="จัดการผู้ใช้งาน">
    <template #actions>
      <UButton label="เพิ่มผู้ใช้" icon="i-lucide-plus" @click="add" />
    </template>

    <TableCard :rows="users" :columns="columns">
      <template #role="{ row, value }">
        <span :class="row.role === 'evaluator' ? 'badge-primary' : 'badge-gray'">{{ value }}</span>
      </template>
      <template #action="{ row }">
        <UDropdownMenu :items="rowMenu(() => edit(row), () => remove(row), () => resetPassword(row))">
          <UButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" />
        </UDropdownMenu>
      </template>
    </TableCard>

    <FormModal v-model:open="open" :title="form.id ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้'" @submit="save">
      <UFormField label="ชื่อ"><UInput v-model="form.fname" required /></UFormField>
      <UFormField label="นามสกุล"><UInput v-model="form.lname" required /></UFormField>
      <UFormField label="ชื่อผู้ใช้"><UInput v-model="form.username" required /></UFormField>
      <UFormField label="บทบาท"><USelect v-model="form.role" :items="roles" :disabled="!!form.id" /></UFormField>
      <UFormField v-if="!form.id" label="รหัสผ่าน (ค่าเริ่มต้น 1234)"><UInput v-model="form.password" type="password" /></UFormField>
    </FormModal>
  </PageShell>
</template>
