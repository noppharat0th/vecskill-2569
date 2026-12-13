<script setup>
const props = defineProps({
  rows: { type: Array, required: true },
  columns: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  emptyText: { type: String, default: 'ไม่พบข้อมูล' },
})

const search = ref('')

function cell(row, col) {
  if (col.value) return col.value(row)
  return row[col.key]
}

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
    <slot name="top" />

    <div class="flex items-center justify-between gap-3 border-b border-gray-100 px-3 py-2 print:hidden">
      <UInput v-model="search" icon="i-lucide-search" placeholder="ค้นหา…" size="sm" class="w-full sm:max-w-xs" />
      <div class="flex items-center gap-2">
        <slot name="filters" />
        <span class="muted">{{ filteredRows.length }} รายการ</span>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-gray-50">
          <tr>
            <th v-for="col in columns" :key="col.key" class="th" :class="{ 'text-center': col.center }">{{ col.label }}</th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="loading">
            <td :colspan="columns.length" class="td text-center">กำลังโหลด…</td>
          </tr>

          <tr v-else-if="filteredRows.length === 0">
            <td :colspan="columns.length" class="td text-center">{{ emptyText }}</td>
          </tr>

          <template v-else>
            <tr v-for="row in filteredRows" :key="row.id" class="border-t border-gray-100 hover:bg-gray-50">
              <td v-for="col in columns" :key="col.key" class="td" :class="{ 'text-center': col.center, 'min-w-48 whitespace-normal': col.wrap }">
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
