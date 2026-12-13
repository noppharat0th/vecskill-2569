<script setup>
definePageMeta({ layout: false })
useHead({ title: 'ตั้งรหัสผ่าน · PersonSystem' })

const { user, fetchMe, logout } = useAuth()
const { alert } = useDialog()
const form = reactive({ newPassword: '', confirmPassword: '' })
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

onMounted(async () => {
  if (user.value) return
  try {
    await fetchMe()
  } catch {
    navigateTo('/')
  }
})

async function submit() {
  error.value = ''

  if (form.newPassword !== form.confirmPassword) {
    error.value = 'รหัสผ่านไม่ตรงกัน'
    return
  }
  if (form.newPassword === '1234') {
    error.value = 'ห้ามใช้รหัสผ่านชั่วคราว (1234)'
    return
  }

  loading.value = true
  try {
    await userApi.setPassword(form)
    user.value.is_reset = 0
    alert('ใช้รหัสผ่านใหม่ในการเข้าสู่ระบบครั้งถัดไป', { title: 'เปลี่ยนรหัสผ่านแล้ว', type: 'success' })
    navigateTo(homePath(user.value.role))
  } catch (e) {
    error.value = errMsg(e)
  }
  loading.value = false
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-box">
      <header class="mb-6">
        <UIcon name="i-lucide-key-round" class="size-8 text-amber-600" />
        <h1 class="mt-3 text-xl font-semibold">ตั้งรหัสผ่านใหม่</h1>
        <p class="muted">บัญชีนี้ใช้รหัสผ่านชั่วคราว กรุณาตั้งรหัสผ่านใหม่ก่อนใช้งาน</p>
      </header>

      <UAlert v-if="error" class="mb-4" color="error" variant="soft" :description="error" />

      <form class="space-y-4" @submit.prevent="submit">
        <UFormField label="รหัสผ่านใหม่">
          <UInput v-model="form.newPassword" :type="showPassword ? 'text' : 'password'" required minlength="5" />
        </UFormField>
        <UFormField label="ยืนยันรหัสผ่านใหม่">
          <UInput v-model="form.confirmPassword" :type="showPassword ? 'text' : 'password'" required minlength="5" />
        </UFormField>
        <UCheckbox v-model="showPassword" label="แสดงรหัสผ่าน" />
        <UButton type="submit" block :loading="loading">เปลี่ยนรหัสผ่าน</UButton>
      </form>

      <UButton color="neutral" class="mt-3" block variant="ghost" @click="logout">ออกจากระบบ</UButton>
    </section>
  </main>
</template>
