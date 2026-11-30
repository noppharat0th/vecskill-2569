<script setup>
definePageMeta({ layout: 'dashboard' })

const users = useList(userApi.list)
onMounted(users.load)

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name', value: row => fullName(row.fname, row.lname) },
  { key: 'username', label: 'Username' },
  { key: 'role', label: 'Role' },
  { key: 'action', label: '' },
]
const roleBadge = { admin: 'badge-gray', evaluator: 'badge-blue', evaluatee: 'badge-violet' }
const roleOptions = ['evaluatee', 'evaluator']

const modal = useFormModal(() => ({ fname: '', lname: '', username: '', password: '', role: 'evaluatee' }))

async function save() {
  const f = modal.form

  try {
    if (modal.isEdit) await userApi.update(f.id, { ...f, password: f.password || undefined })
    else await userApi.create(f)
    modal.close()
    users.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function resetPassword(user) {
  if (!confirm(`Reset password of "${user.username}" to 1234?`)) return
  try {
    await userApi.resetPassword(user.id)
    alert('Password reset to 1234')
    users.load()
  } catch (e) {
    alert(errMsg(e))
  }
}

async function remove(user) {
  if (!confirm(`Delete user "${user.username}"?`)) return
  try {
    await userApi.remove(user.id)
    users.load()
  } catch (e) {
    alert(errMsg(e))
  }
}
</script>

<template>
  <PageShell title="Manage users">
    <template #actions>
      <UButton label="Create user" icon="i-lucide-plus" @click="modal.show()" />
    </template>

    <UAlert v-if="users.error" color="error" variant="soft" :description="users.error" />

    <TableCard :rows="users.rows" :columns="columns" :loading="users.loading" label="users">
      <template #role="{ value }"><span :class="roleBadge[value]">{{ value }}</span></template>
      <template #action="{ row }">
        <RowMenu @edit="modal.show(row)" @reset="resetPassword(row)" @delete="remove(row)" />
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.isEdit ? 'Edit user' : 'Create user'" :error="modal.error" @submit="save">
      <BaseField label="First name"><UInput v-model="modal.form.fname" required /></BaseField>
      <BaseField label="Last name"><UInput v-model="modal.form.lname" required /></BaseField>
      <BaseField label="Username"><UInput v-model="modal.form.username" required /></BaseField>
      <BaseField label="Role"><USelect v-model="modal.form.role" :items="roleOptions" :disabled="modal.isEdit" /></BaseField>
      <BaseField label="Password(ค่าเริ่มต้น 1234)"><UInput v-model="modal.form.password" type="password" /></BaseField>
    </FormModal>
  </PageShell>
</template>
