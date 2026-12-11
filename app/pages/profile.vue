<script setup>
definePageMeta({ layout: 'dashboard' })

// แก้ไขข้อมูลส่วนตัวเบื้องต้น (5.2.2)
const { user, fetchMe } = useAuth()
const { alert } = useDialog()
const form = reactive({ fname: user.value?.fname, lname: user.value?.lname, username: user.value?.username })
const loading = ref(false)
const error = ref('')

async function save() {
  loading.value = true
  error.value = ''
  try {
    await userApi.update(user.value.id, form)
    await fetchMe()
    alert('บันทึกข้อมูลส่วนตัวแล้ว', { title: 'บันทึกแล้ว', type: 'success' })
  } catch (e) {
    error.value = errMsg(e)
  }
  loading.value = false
}
</script>

<template>
  <PageShell title="ข้อมูลส่วนตัว" description="แก้ไขข้อมูลส่วนตัวเบื้องต้น">
    <form class="card grid max-w-xl gap-4 p-5 sm:grid-cols-2" @submit.prevent="save">
      <UAlert v-if="error" class="sm:col-span-2" color="error" variant="soft" :description="error" />
      <UFormField label="ชื่อ"><UInput v-model="form.fname" required /></UFormField>
      <UFormField label="นามสกุล"><UInput v-model="form.lname" required /></UFormField>
      <UFormField label="ชื่อผู้ใช้" class="sm:col-span-2"><UInput v-model="form.username" required /></UFormField>
      <div class="flex gap-2 sm:col-span-2">
        <UButton type="submit" label="บันทึก" :loading="loading" />
        <UButton label="เปลี่ยนรหัสผ่าน" variant="outline" to="/change-password" />
      </div>
    </form>
  </PageShell>
</template>
