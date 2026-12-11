<script setup>
const open = defineModel('open', { type: Boolean, default: false })

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  error: { type: String, default: '' },
  submitLabel: { type: String, default: 'บันทึก' },
  // @submit ของ parent (รองรับ async) -> ปุ่มบันทึกจะหมุนและกดซ้ำไม่ได้ระหว่างบันทึก
  onSubmit: { type: Function, default: null },
})

const saving = ref(false)
async function submit() {
  if (saving.value) return
  saving.value = true
  try {
    await props.onSubmit?.()
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UModal v-model:open="open">
    <template #content>
      <!-- หัว/ท้ายอยู่กับที่ เนื้อหาเลื่อนได้ (จอเล็กไม่ล้น) -->
      <form class="flex max-h-[90vh] flex-col" @submit.prevent="submit">
        <header class="border-b border-gray-100 px-6 py-4">
          <h2 class="title">{{ title }}</h2>
          <p v-if="description" class="mt-0.5 text-sm text-gray-500">{{ description }}</p>
        </header>

        <div class="grid flex-1 gap-5 overflow-y-auto px-6 py-5 sm:grid-cols-2">
          <slot />
          <UAlert v-if="error" class="sm:col-span-2" color="error" variant="soft" icon="i-lucide-circle-alert" :description="error" />
        </div>

        <footer class="flex justify-end gap-2 border-t border-gray-100 px-6 py-3">
          <UButton label="ยกเลิก" color="neutral" variant="outline" :disabled="saving" @click="open = false" />
          <UButton :label="submitLabel" type="submit" icon="i-lucide-check" :loading="saving" />
        </footer>
      </form>
    </template>
  </UModal>
</template>
