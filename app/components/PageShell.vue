<!--
  โครงหน้า dashboard: หัวข้อ + ปุ่มด้านขวา + เนื้อหา
  <PageShell title="Users" description="...">
    <template #actions><UButton label="Add" /></template>
    ...เนื้อหา...
  </PageShell>
-->
<script setup>
const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
})

// ตั้งชื่อแท็บ browser ให้อัตโนมัติ (ไม่ต้องเขียน useHead ในทุกหน้า)
useHead({ title: () => props.title + ' · PersonSystem' })
</script>

<template>
  <main class="min-w-0 flex-1 space-y-4 p-5 sm:px-7">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">{{ title }}</h1>
        <p class="muted">{{ description }}</p>
      </div>
      <div class="flex gap-2">
        <slot name="actions" />
      </div>
    </header>

    <slot />
  </main>
</template>
