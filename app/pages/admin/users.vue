<script setup>
definePageMeta({ layout: 'dashboard' })

const users = useList(userApi.list)
onMounted(users.load)

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'ชื่อ-นามสกุล', value: row => fullName(row.fname, row.lname) },
  { key: 'username', label: 'ชื่อผู้ใช้' },
  { key: 'role', label: 'บทบาท' },
  { key: 'action', label: '' },
]
const roleBadge = { admin: 'badge-gray', evaluator: 'badge-orange', evaluatee: 'badge-gray' }
const roleOptions = ['evaluatee', 'evaluator'].map(value => ({ label: roleText[value], value }))

const modal = useFormModal(() => ({ fname: '', lname: '', username: '', password: '', role: 'evaluatee' }))
const { confirm, alert } = useDialog()

async function save() {
  const f = modal.form

  try {
    if (modal.isEdit) {
      await userApi.update(f.id, { ...f, password: f.password || undefined })
      alert(`แก้ไขข้อมูลของ ${f.username} แล้ว`, { title: 'บันทึกการแก้ไขแล้ว', type: 'success' })
    } else {
      await userApi.create(f)
      const password = f.password ? 'รหัสผ่านที่กำหนด' : 'รหัสผ่านเริ่มต้น 1234'
      alert(`${f.username} เข้าสู่ระบบได้ด้วย${password}`, { title: 'เพิ่มผู้ใช้แล้ว', type: 'success' })
    }
    modal.close()
    users.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function resetPassword(user) {
  if (!await confirm(`รีเซ็ตรหัสผ่านของ "${user.username}" เป็น 1234?`, { title: 'รีเซ็ตรหัสผ่าน', okLabel: 'รีเซ็ต' })) return
  try {
    await userApi.resetPassword(user.id)
    alert(`${user.username} ต้องตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งถัดไป`, { title: 'รีเซ็ตรหัสผ่านเป็น 1234 แล้ว', type: 'success' })
    users.load()
  } catch (e) {
    alert(errMsg(e), { title: 'รีเซ็ตไม่สำเร็จ', type: 'error' })
  }
}

async function remove(user) {
  if (!await confirm(`"${user.username}" จะถูกลบถาวร`, { title: 'ลบผู้ใช้?', type: 'error', okLabel: 'ลบ' })) return
  try {
    await userApi.remove(user.id)
    alert(`ลบ ${user.username} แล้ว`, { title: 'ลบผู้ใช้แล้ว', type: 'success' })
    users.load()
  } catch (e) {
    alert(errMsg(e), { title: 'ลบไม่สำเร็จ', type: 'error' })
  }
}
</script>

<template>
  <PageShell title="จัดการผู้ใช้งาน">
    <template #actions>
      <UButton label="เพิ่มผู้ใช้" icon="i-lucide-plus" @click="modal.show()" />
    </template>

    <UAlert v-if="users.error" color="error" variant="soft" :description="users.error" />

    <TableCard :rows="users.rows" :columns="columns" :loading="users.loading">
      <template #role="{ value }"><span :class="roleBadge[value]">{{ roleText[value] }}</span></template>
      <template #action="{ row }">
        <UDropdownMenu :items="rowMenu({ edit: () => modal.show(row), reset: () => resetPassword(row), remove: () => remove(row) })"><UButton color="neutral" icon="i-lucide-ellipsis" variant="ghost" /></UDropdownMenu>
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.isEdit ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้'" :error="modal.error" @submit="save">
      <UFormField label="ชื่อ"><UInput v-model="modal.form.fname" required /></UFormField>
      <UFormField label="นามสกุล"><UInput v-model="modal.form.lname" required /></UFormField>
      <UFormField label="ชื่อผู้ใช้"><UInput v-model="modal.form.username" required /></UFormField>
      <UFormField label="บทบาท"><USelect v-model="modal.form.role" :items="roleOptions" :disabled="modal.isEdit" /></UFormField>
      <UFormField label="รหัสผ่าน (ค่าเริ่มต้น 1234)"><UInput v-model="modal.form.password" type="password" /></UFormField>
    </FormModal>
  </PageShell>
</template>
