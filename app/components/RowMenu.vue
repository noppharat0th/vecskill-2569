<script setup>
const props = defineProps({
  onEdit: Function,
  onReset: Function,
  onDelete: Function,
})

const items = []
if (props.onEdit) items.push({ label: 'Edit', icon: 'i-lucide-pencil', onSelect: props.onEdit })
if (props.onReset) items.push({ label: 'Reset password', icon: 'i-lucide-key-round', onSelect: props.onReset })
if (props.onDelete) items.push({ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: props.onDelete })
</script>

<template>
  <UDropdownMenu :items="items">
    <UButton icon="i-lucide-ellipsis" variant="ghost" />
  </UDropdownMenu>
</template>
