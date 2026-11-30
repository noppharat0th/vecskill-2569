<!--
  ตาราง + ช่องค้นหา
  <TableCard :rows="users.rows" :columns="columns" :loading="users.loading" label="users">
    <template #role="{ value }">...</template>     ← ปรับช่องไหน ใช้ชื่อ key ของ column นั้น
  </TableCard>

  columns = [{ key: 'name', label: 'Name' }]
  ถ้าค่าไม่ได้อยู่ใน row ตรงๆ ใส่ value: row => ... ได้
-->
<script setup>
const props = defineProps({
  rows: { type: Array, required: true },
  columns: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  label: { type: String, default: 'items' },
  emptyText: { type: String, default: 'No data found.' },
})

const search = ref('')

// ค่าของแต่ละช่อง
function cell(row, col) {
  if (col.value) return col.value(row)
  return row[col.key]
}

// กรองแถวตามคำค้น (ค้นจากทุกช่อง)
const filteredRows = computed(() => {
  const text = search.value.trim().toLowerCase()
  if (!text) return props.rows

  return props.rows.filter(row =>
    props.columns.some(col => String(cell(row, col) ?? '').toLowerCase().includes(text)),
  )
})
</script>

<template>
  <section class="card overflow-hidden">
    <div class="flex items-center justify-between gap-3 border-b border-gray-100 px-3 py-2">
      <UInput v-model="search" icon="i-lucide-search" :placeholder="`Search ${label}…`" class="w-full sm:max-w-xs" />
      <span class="muted">{{ filteredRows.length }} {{ label }}</span>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-gray-50">
          <tr>
            <th v-for="col in columns" :key="col.key" class="th">{{ col.label }}</th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="loading">
            <td :colspan="columns.length" class="td text-center">Loading…</td>
          </tr>

          <tr v-else-if="filteredRows.length === 0">
            <td :colspan="columns.length" class="td text-center">{{ emptyText }}</td>
          </tr>

          <template v-else>
            <tr v-for="row in filteredRows" :key="row.id" class="border-t border-gray-100 hover:bg-gray-50">
              <td v-for="col in columns" :key="col.key" class="td">
                <slot :name="col.key" :row="row" :value="cell(row, col)">
                  {{ cell(row, col) ?? '—' }}
                </slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </section>
</template>
