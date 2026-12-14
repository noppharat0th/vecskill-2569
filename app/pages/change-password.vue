<script setup>
definePageMeta({ layout: false })
useHead({ title: 'ตั้งรหัสผ่าน · PersonSystem' })

const { user, logout } = useAuth()
const form = ref({ newPassword: '', confirmPassword: '' })
const showPassword = ref(false)

async function submit() {
  await api('PUT', '/auth/set-password', form.value)
  user.value.is_reset = 0
  notify('เปลี่ยนรหัสผ่านแล้ว')
  navigateTo(homePath(user.value.role))
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-box">
      <header class="mb-6">
        <UIcon name="i-lucide-key-round" class="size-8 text-amber-600" />
        <h1 class="mt-3 text-xl font-semibold">ตั้งรหัสผ่านใหม่</h1>
        <p class="muted">กรุณาตั้งรหัสผ่านใหม่ก่อนใช้งาน</p>
      </header>

      <form class="space-y-4" @submit.prevent="submit">
        <UFormField label="รหัสผ่านใหม่">
          <UInput v-model="form.newPassword" :type="showPassword ? 'text' : 'password'" required />
        </UFormField>
        <UFormField label="ยืนยันรหัสผ่านใหม่">
          <UInput v-model="form.confirmPassword" :type="showPassword ? 'text' : 'password'" required />
        </UFormField>
        <UCheckbox v-model="showPassword" label="แสดงรหัสผ่าน" />
        <UButton type="submit" label="เปลี่ยนรหัสผ่าน" block />
      </form>

      <UButton v-if="user?.is_reset === 1" label="ออกจากระบบ" color="neutral" class="mt-3" block variant="ghost" @click="logout" />
      <UButton v-else label="ย้อนกลับ" color="neutral" class="mt-3" block variant="ghost" :to="homePath(user?.role)" />
    </section>
  </main>
</template>
