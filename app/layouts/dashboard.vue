<script setup lang="ts">
const expanded = useState<boolean>('dashboard-sidebar-expanded', () => true)
const { user, logout, fetchMe } = useAuth()
const { alert } = useDialog()

const roleLabel = roleText
const displayName = computed(() => fullName(user.value?.fname, user.value?.lname, user.value?.username))
const initials = computed(() => ((user.value?.fname?.[0] ?? '') + (user.value?.lname?.[0] ?? '')).toUpperCase() || '?')

// ข้อมูลส่วนตัว (5.2.2): กดที่ avatar เพื่อเปิด modal แก้ไข
const profile = reactive({ open: false, error: '', form: { fname: '', lname: '', username: '' } })
function openProfile() {
  const { fname = '', lname = '', username = '' } = user.value ?? {}
  Object.assign(profile, { open: true, error: '', form: { fname, lname, username } })
}
async function saveProfile() {
  profile.error = ''
  try {
    await userApi.update(user.value!.id, profile.form)
    await fetchMe()
    profile.open = false
    alert('บันทึกข้อมูลส่วนตัวแล้ว', { title: 'บันทึกแล้ว', type: 'success' })
  } catch (e) {
    profile.error = errMsg(e)
  }
}

// เมนูตาม role
const menus: Record<string, { label: string, icon: string, to: string }[]> = {
  admin: [
    { label: 'ภาพรวม', icon: 'i-lucide-home', to: '/admin' },
    { label: 'ผู้ใช้งาน', icon: 'i-lucide-users-round', to: '/admin/users' },
    { label: 'หัวข้อการประเมิน', icon: 'i-lucide-clipboard-check', to: '/admin/evaluations' },
    { label: 'ตัวชี้วัด', icon: 'i-lucide-chart-no-axes-column-increasing', to: '/admin/indicators' },
    { label: 'มอบหมายกรรมการ', icon: 'i-lucide-list-checks', to: '/admin/assignments' },
    { label: 'รายงาน', icon: 'i-lucide-file-chart-column', to: '/admin/reports' },
  ],
  evaluator: [{ label: 'รายชื่อที่ต้องประเมิน', icon: 'i-lucide-clipboard-check', to: '/evaluator' }],
  evaluatee: [{ label: 'การประเมินของฉัน', icon: 'i-lucide-clipboard-check', to: '/evaluatee' }],
}
const sections = computed(() => {
  const items = menus[user.value?.role ?? '']
  if (!items) return []
  return [{ title: 'เมนู', items }]
})
</script>

<template>
  <div class="flex min-h-screen w-full bg-[#f7f8fa]">
    <aside
        class="sticky top-0 flex h-screen shrink-0 flex-col border-r border-gray-200 bg-white px-2.5 py-3 transition-[width] duration-300 ease-in-out"
    :class="expanded ? 'w-56' : 'w-[60px]'"
    aria-label="เมนูหลัก"
  >
    <div class="flex h-11 items-center gap-3 px-1">
      <NuxtLink :to="homePath(user?.role)" class="flex min-w-0 flex-1 items-center gap-2.5">
        <img src="/logo2.png" class="h-13 w-13 shrink-0 object-contain" alt="">
        <span v-if="expanded" class="min-w-0 leading-tight -ml-2">
          <span class="block text-sm font-bold text-gray-900">MEC</span>
          <span class="block text-[11px] text-gray-500">Mukdahan</span>
        </span>
      </NuxtLink>
      <UTooltip :text="expanded ? 'ย่อเมนู' : 'ขยายเมนู'" :content="{ side: 'right' }">
        <button
          type="button"
          class="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          :aria-label="expanded ? 'ย่อเมนู' : 'ขยายเมนู'"
          :aria-expanded="expanded"
          @click="expanded = !expanded"
        >
          <UIcon :name="expanded ? 'i-lucide-panel-left-close' : 'i-lucide-panel-left-open'" class="size-4" />
        </button>
      </UTooltip>
    </div>

    <div class="my-4 border-t border-gray-100" />

    <nav class="flex-1 space-y-6 overflow-y-auto overflow-x-hidden">
      <section v-for="section in sections" :key="section.title">
        <p v-if="expanded" class="mb-2 px-2 text-[10px] font-semibold tracking-[0.12em] text-gray-400">
          {{ section.title }}
        </p>
        <div class="space-y-1">
          <UTooltip
            v-for="item in section.items"
            :key="item.label"
            :text="item.label"
            :content="{ side: 'right' }"
            :disabled="expanded"
          >
            <NuxtLink
              :to="item.to"
              :title="expanded ? undefined : item.label"
              active-class="!bg-gray-100 !font-medium !text-gray-950"
              class="flex h-8 items-center gap-3 rounded-lg px-2.5 text-[12px] text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
            >
              <UIcon :name="item.icon" class="size-[18px] shrink-0" />
              <span v-if="expanded" class="truncate">{{ item.label }}</span>
            </NuxtLink>
          </UTooltip>
        </div>
      </section>
    </nav>

    <div class="border-t border-gray-100 pt-3">
      <div class="flex items-center gap-2.5 rounded-lg px-2 py-2" :class="expanded ? '' : 'flex-col justify-center'">
        <UTooltip v-if="expanded" text="ข้อมูลส่วนตัว">
          <button type="button" class="-m-1 flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 text-left hover:bg-gray-50" @click="openProfile">
            <span class="min-w-0 flex-1">
              <span class="block truncate text-xs font-medium text-gray-800">{{ displayName }}</span>
              <span class="block truncate text-[11px] text-gray-500">{{ roleLabel[user?.role] }}</span>
            </span>
          </button>
        </UTooltip>
        <UTooltip v-if="!expanded" text="ข้อมูลส่วนตัว" :content="{ side: 'right' }">
          <button type="button" class="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[11px] font-semibold text-white" aria-label="ข้อมูลส่วนตัว" @click="openProfile">{{ initials }}</button>
        </UTooltip>
        <UTooltip v-if="!expanded" text="ออกจากระบบ" :content="{ side: 'right' }">
          <button
            type="button"
            class="flex size-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            aria-label="ออกจากระบบ"
            @click="logout"
          >
            <UIcon name="i-lucide-log-out" class="size-4" />
          </button>
        </UTooltip>
        <UButton
          v-else
          icon="i-lucide-log-out"
          color="neutral"
          variant="ghost"
          size="xs"
          aria-label="ออกจากระบบ"
          @click="logout"
        />
      </div>
    </div>
    </aside>
    <div class="min-w-0 flex-1">
      <slot />
    </div>

    <FormModal v-model:open="profile.open" title="ข้อมูลส่วนตัว" description="แก้ไขข้อมูลส่วนตัวเบื้องต้น" :error="profile.error" @submit="saveProfile">
      <UFormField label="ชื่อ"><UInput v-model="profile.form.fname" required class="w-full" /></UFormField>
      <UFormField label="นามสกุล"><UInput v-model="profile.form.lname" required class="w-full" /></UFormField>
      <UFormField label="ชื่อผู้ใช้" class="sm:col-span-2"><UInput v-model="profile.form.username" required class="w-full" /></UFormField>
      <UButton label="เปลี่ยนรหัสผ่าน" icon="i-lucide-key-round" variant="link" class="justify-self-start px-0 sm:col-span-2" to="/change-password" @click="profile.open = false" />
    </FormModal>
  </div>
</template>
