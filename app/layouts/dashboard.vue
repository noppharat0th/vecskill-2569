<script setup lang="ts">
import Sidebar from './sidebar.vue'
</script>

<template>
  <div class="flex min-h-screen w-full bg-[#f7f8fa]">
    <Sidebar class="print:hidden" />
    <div class="min-w-0 flex-1">
      <slot />
    </div>
  </div>
</template>
