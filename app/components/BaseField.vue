<script setup>
defineOptions({ inheritAttrs: false })
defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
})
</script>

<template>
  <label v-bind="$attrs" class="block space-y-1.5 *:w-full">
    <span class="block text-sm font-medium text-gray-700">{{ label }}</span>
    <slot />
    <span v-if="hint" class="block text-xs text-gray-500">{{ hint }}</span>
  </label>
</template>
  