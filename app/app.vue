<script setup>
// global confirm dialog (useDialog)
const { dialog, close } = useDialog()

const styles = {
  info: { icon: 'i-lucide-info', circle: 'bg-blue-50 text-blue-600', button: 'neutral' },
  success: { icon: 'i-lucide-circle-check', circle: 'bg-emerald-50 text-emerald-600', button: 'neutral' },
  warning: { icon: 'i-lucide-triangle-alert', circle: 'bg-amber-50 text-amber-600', button: 'neutral' },
  error: { icon: 'i-lucide-circle-x', circle: 'bg-red-50 text-red-600', button: 'error' },
}
const style = computed(() => styles[dialog.value.type] ?? styles.info)

function onOpenChange(open) {
  if (!open) close(false)
}
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <UModal :open="dialog.open" :ui="{ content: 'max-w-sm' }" @update:open="onOpenChange">
      <template #content>
        <div class="p-6 text-center">
          <span class="mx-auto flex size-12 items-center justify-center rounded-full" :class="style.circle">
            <UIcon :name="style.icon" class="size-6" />
          </span>
          <h2 class="title mt-4">{{ dialog.title }}</h2>
          <p class="mt-1 text-sm text-gray-500">{{ dialog.message }}</p>
  
          <div class="mt-6 flex gap-2">
            <UButton :label="dialog.cancelLabel" variant="outline" block @click="close(false)" />
            <UButton :label="dialog.okLabel" :color="style.button" block @click="close(true)" />
          </div>
        </div>
      </template>
    </UModal>
  </UApp>
</template>
