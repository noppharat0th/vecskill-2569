<script setup>
definePageMeta({ layout: false })
useHead({ title: 'Sign in · PersonSystem' })

const { login } = useAuth()
const form = reactive({ username: '', password: '' })
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await login(form)
  } catch (e) {
    error.value = errMsg(e, 'Unable to sign in.')
  }
  loading.value = false
}
</script>

<template>
  <main class="auth-page auth-gradient">
    <section class="auth-box">
      <header class="mb-7 text-center">
        <img class="mx-auto h-16 w-16 object-contain" src="/logo2.png" alt="">
        <h1 class="mt-3 text-xl font-semibold tracking-tight">Performance Evaluation System</h1>
        <p class="muted">Sign in to your workspace</p>
      </header>

      <UAlert v-if="error" class="mb-5" color="error" variant="soft" title="Sign in failed" :description="error" />
      <form class="space-y-4" @submit.prevent="submit">
        <BaseField label="Username">
          <UInput v-model="form.username" autocomplete="username" placeholder="Enter your username" required autofocus />
        </BaseField>
        <BaseField label="Password">
          <UInput v-model="form.password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Enter your password" required>
            <template #trailing>
              <button type="button" class="text-gray-400" @click="showPassword = !showPassword">
                <UIcon :name="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'" class="size-4" />
              </button>
            </template>
          </UInput>
        </BaseField>
        <UButton type="submit" block :loading="loading">Sign in</UButton>
      </form>
      <p class="muted mt-5 text-center">&copy; 2026 Vecskill By Mukdahan</p>
    </section>
  </main>
</template>
