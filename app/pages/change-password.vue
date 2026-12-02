<script setup>
definePageMeta({ layout: false })
useHead({ title: 'Set password · PersonSystem' })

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
    error.value = 'Passwords do not match.'
    return
  }
  if (form.newPassword === '1234') {
    error.value = 'Choose a password other than the temporary password.'
    return
  }

  loading.value = true
  try {
    await userApi.setPassword(form)
    user.value.is_reset = 0
    alert('Use your new password next time you sign in.', { title: 'Password updated', type: 'success' })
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
        <h1 class="mt-3 text-xl font-semibold">Set a new password</h1>
        <p class="muted">Your account is using a temporary password. Set a personal password to continue.</p>
      </header>

      <UAlert v-if="error" class="mb-4" color="error" variant="soft" :description="error" />

      <form class="space-y-4" @submit.prevent="submit">
        <BaseField label="New password">
          <UInput v-model="form.newPassword" :type="showPassword ? 'text' : 'password'" required minlength="5" />
        </BaseField>
        <BaseField label="Confirm new password">
          <UInput v-model="form.confirmPassword" :type="showPassword ? 'text' : 'password'" required minlength="5" />
        </BaseField>
        <UCheckbox v-model="showPassword" label="Show password" />
        <UButton type="submit" block :loading="loading">Update password</UButton>
      </form>

      <UButton class="mt-3" block variant="ghost" @click="logout">Sign out</UButton>
    </section>
  </main>
</template>
