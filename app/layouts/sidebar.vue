<script setup lang="ts">
const expanded = useState<boolean>('dashboard-sidebar-expanded', () => true)
const { user, logout } = useAuth()

const roleLabel: Record<string, string> = { admin: 'Admin', evaluator: 'Evaluator', evaluatee: 'Evaluatee' }
const displayName = computed(() => fullName(user.value?.fname, user.value?.lname, user.value?.username))
const initials = computed(() => ((user.value?.fname?.[0] ?? '') + (user.value?.lname?.[0] ?? '')).toUpperCase() || '?')

const sections = computed(() => {
  if (user.value?.role === 'evaluator') return [{ title: 'WORKSPACE', items: [
    { label: 'My evaluations', icon: 'i-lucide-clipboard-check', to: '/evaluator' },
  ] }]
  if (user.value?.role === 'evaluatee') return [{ title: 'WORKSPACE', items: [
    { label: 'My assessment', icon: 'i-lucide-clipboard-check', to: '/evaluatee' },
  ] }]
  if (user.value?.role !== 'admin') return []
  return [{ title: 'WORKSPACE', items: [
    { label: 'Overview', icon: 'i-lucide-home', to: '/admin' },
    { label: 'Users', icon: 'i-lucide-users-round', to: '/admin/users' },
    { label: 'Evaluations', icon: 'i-lucide-clipboard-check', to: '/admin/evaluations' },
    { label: 'Indicators', icon: 'i-lucide-chart-no-axes-column-increasing', to: '/admin/indicators' },
    { label: 'Assignments', icon: 'i-lucide-list-checks', to: '/admin/assignments' },
    { label: 'Reports', icon: 'i-lucide-file-chart-column', to: '/admin/reports' },
  ] }]
})
</script>

<template>
  <aside
    class="sticky top-0 flex h-screen shrink-0 flex-col border-r border-gray-200 bg-white px-2.5 py-3 transition-[width] duration-300 ease-in-out"
    :class="expanded ? 'w-56' : 'w-[60px]'"
    aria-label="Main navigation"
  >
    <div class="flex h-11 items-center gap-3 px-1">
      <NuxtLink :to="homePath(user?.role)" class="flex min-w-0 flex-1 items-center gap-2.5">
        <img src="/logo2.png" class="h-13 w-13 shrink-0 object-contain" alt="">
        <span v-if="expanded" class="min-w-0 leading-tight -ml-2">
          <span class="block text-sm font-bold text-gray-900">MEC</span>
          <span class="block text-[11px] text-gray-500">Mukdahan</span>
        </span>
      </NuxtLink>
      <UTooltip :text="expanded ? 'Collapse sidebar' : 'Expand sidebar'" :content="{ side: 'right' }">
        <button
          type="button"
          class="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          :aria-label="expanded ? 'Collapse sidebar' : 'Expand sidebar'"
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
      <div class="flex items-center gap-2.5 rounded-lg px-2 py-2" :class="expanded ? '' : 'justify-center'">
        <span v-if="expanded" class="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[11px] font-semibold text-white">{{ initials }}</span>
        <div v-if="expanded" class="min-w-0 flex-1">
          <p class="truncate text-xs font-medium text-gray-800">{{ displayName }}</p>
          <p class="truncate text-[11px] text-gray-500">{{ roleLabel[user?.role] }} · @{{ user?.username }}</p>
        </div>
        <UTooltip v-if="!expanded" text="Log out" :content="{ side: 'right' }">
          <button
            type="button"
            class="flex size-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            aria-label="Log out"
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
          aria-label="Log out"
          @click="logout"
        />
      </div>
    </div>
  </aside>
</template>

