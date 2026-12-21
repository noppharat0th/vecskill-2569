<script setup>
import { ask } from '~/utils/api'
definePageMeta({ layout: 'dashboard' })

const loading = ref(false)
const fileInput = ref(null)

async function backup() {
  loading.value = true
  try {
    const data = await api('GET', '/backup')
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: `backup-${new Date().toLocaleDateString('en-CA')}.json` }).click()
    URL.revokeObjectURL(url)
    notify('สำรองข้อมูลสำเร็จ')
  } finally {
    loading.value = false
  }
}

async function restore(e) {
  const file = e.target.files?.[0]
  if (!file) return
  let json
  try {
    json = JSON.parse(await file.text())
  } catch {
    e.target.value = ''
    return notify('ไฟล์ JSON ไม่ถูกต้อง', 'error')
  }
  e.target.value = ''
  if (!await ask('ข้อมูลปัจจุบันจะถูกแทนที่ทั้งหมด ยืนยันการกู้คืน?')) return
  loading.value = true
  try {
    await api('POST', '/backup/restore', json)
    notify('กู้คืนข้อมูลสำเร็จ')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <PageShell title="สำรองและกู้คืนข้อมูล">
    <div class="grid gap-4 sm:grid-cols-2">
      <div class="rounded-xl border border-gray-200 bg-white p-5 space-y-3">
        <h2 class="text-sm font-semibold text-gray-900">สำรองข้อมูล (Backup)</h2>
        <p class="text-xs text-gray-500">ดาวน์โหลดข้อมูลทั้งหมดในฐานข้อมูลเป็นไฟล์ .json</p>
        <UButton label="ดาวน์โหลด Backup" icon="i-lucide-download" :loading="loading" @click="backup" />
      </div>

      <div class="rounded-xl border border-gray-200 bg-white p-5 space-y-3">
        <h2 class="text-sm font-semibold text-gray-900">กู้คืนข้อมูล (Restore)</h2>
        <p class="text-xs text-gray-500">เลือกไฟล์ .json ที่สำรองไว้เพื่อนำข้อมูลกลับเข้าสู่ระบบ</p>
        <input ref="fileInput" type="file" accept=".json" class="hidden" @change="restore">
        <UButton label="อัปโหลดไฟล์ Restore" icon="i-lucide-upload" color="neutral" variant="outline" :loading="loading" @click="fileInput.click()" />
      </div>
    </div>
  </PageShell>
</template>
