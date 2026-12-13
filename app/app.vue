<script setup>
import { confirmBox, answer } from '~/utils/api'
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <UModal :open="confirmBox.open" :ui="{ overlay: 'z-60', content: 'max-w-sm z-60' }" @update:open="answer(false)">
      <template #content>
        <div class="p-6 text-center">
          <span class="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <UIcon name="i-lucide-triangle-alert" class="size-6" />
          </span>
          <h2 class="title mt-4">{{ confirmBox.text }}</h2>
          <div class="mt-6 flex gap-2">
            <UButton label="ยกเลิก" color="neutral" variant="outline" block @click="answer(false)" />
            <UButton label="ยืนยัน" block @click="answer(true)" />
          </div>
        </div>
      </template>
    </UModal>
  </UApp>
</template>
