<script setup>
const open = defineModel('open', { type: Boolean, default: false })

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  error: { type: String, default: '' },
  submitLabel: { type: String, default: 'บันทึก' },
})

defineEmits(['submit'])
</script>

<template>
  <UModal v-model:open="open">
    <template #content>
      <div class="max-h-[90vh] space-y-5 overflow-y-auto p-6">
        <header>
          <h2 class="title">{{ title }}</h2>
          <p class="text-sm text-gray-500">{{ description }}</p>
        </header>

        <UAlert v-if="error" color="error" variant="soft" :description="error" />

        <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="$emit('submit')">
          <slot />

          <footer class="flex justify-end gap-2 border-t border-gray-100 pt-4 sm:col-span-2">
            <UButton label="ยกเลิก" variant="ghost" @click="open = false" />
            <UButton :label="submitLabel" type="submit" />
          </footer>
        </form>
      </div>
    </template>
  </UModal>
</template>
