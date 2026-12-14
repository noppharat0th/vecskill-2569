<script setup>
definePageMeta({ layout: false })
useHead({ title: 'เข้าสู่ระบบ · PersonSystem' })

const { login } = useAuth()
const form = ref({ username: '', password: '' })
const showPassword = ref(false)
</script>

<template>
  <main class="auth-page auth-gradient">
    <section class="auth-box">
      <header class="mb-7 text-center">
        <img class="mx-auto h-16 w-16 object-contain" src="/logo2.png" alt="">
        <h1 class="mt-3 text-xl font-semibold tracking-tight">ระบบประเมินบุคลากร</h1>
        <p class="muted">เข้าสู่ระบบเพื่อใช้งาน</p>
      </header>

      <form class="space-y-4" @submit.prevent="login(form)">
        <UFormField label="ชื่อผู้ใช้">
          <UInput v-model="form.username" autocomplete="username" placeholder="กรอกชื่อผู้ใช้" required autofocus />
        </UFormField>
        <UFormField label="รหัสผ่าน">
          <UInput v-model="form.password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="กรอกรหัสผ่าน" required>
            <template #trailing>
              <button type="button" class="text-gray-400" @click="showPassword = !showPassword">
                <UIcon :name="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'" class="size-4" />
              </button>
            </template>
          </UInput>
        </UFormField>
        <UButton type="submit" label="เข้าสู่ระบบ" block />
      </form>
      <p class="muted mt-5 text-center">&copy; 2026 Vecskill By Mukdahan</p>
    </section>
  </main>
</template>
