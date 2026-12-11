<script setup>
definePageMeta({ layout: 'dashboard' })

const evalId = ref('')
const evaluations = useList(evaluationApi.list)
const indicators = useList(() => indicatorApi.list(evalId.value))

const evaluationOptions = computed(() => evaluations.rows.map(e => ({ label: e.title, value: String(e.id) })))

onMounted(async () => {
  await evaluations.load()
  evalId.value = evaluationOptions.value[0]?.value || ''
})

watch(evalId, indicators.load)

const columns = [
  { key: 'name', label: 'ตัวชี้วัด' },
  { key: 'description', label: 'รายละเอียด' },
  { key: 'weight', label: 'น้ำหนัก' },
  { key: 'type', label: 'รูปแบบการประเมิน' },
  { key: 'type_file', label: 'หลักฐาน' },
  { key: 'action', label: '' },
]
const typeOptions = [{ label: 'สเกลคะแนน 1–4', value: 'score' }, { label: 'มี / ไม่มี', value: 'boolean' }]
const evidenceOptions = [{ label: 'แนบไฟล์ (PDF/รูปภาพ)', value: 'file' }, { label: 'ลิงก์ URL', value: 'url' }]

const defaultLevels = () => [
  { level: 1, description: 'ปฏิบัติได้ต่ำกว่าระดับที่คาดหวังมาก' },
  { level: 2, description: 'ปฏิบัติได้ต่ำกว่าระดับที่คาดหวัง' },
  { level: 3, description: 'ปฏิบัติได้ตามระดับที่คาดหวัง' },
  { level: 4, description: 'ปฏิบัติได้สูงกว่าระดับที่คาดหวัง' },
]
const levels = ref([])

const modal = useFormModal(() => ({ eval_id: evalId.value, name: '', description: '', weight: 1, type: 'score', type_file: 'file' }))
const { confirm, alert } = useDialog()

async function open(row) {
  modal.show(row)
  levels.value = defaultLevels()
  if (row?.type !== 'score') return
  try {
    levels.value = await indicatorApi.levels(row.id)
  } catch (e) {
    modal.error = 'โหลดระดับคะแนนไม่สำเร็จ: ' + errMsg(e)
  }
}

async function save() {
  const f = modal.form
  try {
    if (modal.isEdit) await indicatorApi.update(f.id, f)
    else await indicatorApi.create({ ...f, levels: levels.value })
    alert(`${modal.isEdit ? 'แก้ไข' : 'เพิ่ม'} "${f.name}" แล้ว`, { title: modal.isEdit ? 'แก้ไขตัวชี้วัดแล้ว' : 'เพิ่มตัวชี้วัดแล้ว', type: 'success' })
    modal.close()
    indicators.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function remove(row) {
  if (!await confirm(`"${row.name}" จะถูกลบถาวร`, { title: 'ลบตัวชี้วัด?', type: 'error', okLabel: 'ลบ' })) return
  try {
    await indicatorApi.remove(row.id)
    alert(`ลบ "${row.name}" แล้ว`, { title: 'ลบตัวชี้วัดแล้ว', type: 'success' })
    indicators.load()
  } catch (e) {
    alert(errMsg(e), { title: 'ลบไม่สำเร็จ', type: 'error' })
  }
}
</script>

<template>
  <PageShell title="ตัวชี้วัด">
    <template #actions>
      <UButton label="เพิ่มตัวชี้วัด" icon="i-lucide-plus" :disabled="!evalId" @click="open()" />
    </template>

    <UAlert v-if="evaluations.error || indicators.error" color="error" variant="soft" :description="evaluations.error || indicators.error" />

    <div class="card p-4">
      <UFormField label="หัวข้อการประเมิน">
        <USelect v-model="evalId" :items="evaluationOptions" placeholder="กรุณาเพิ่มหัวข้อการประเมินก่อน" />
      </UFormField>
    </div>

    <TableCard :rows="indicators.rows" :columns="columns" :loading="indicators.loading">
      <template #type="{ value }">
        <span :class="value === 'score' ? 'badge-violet' : 'badge-blue'">{{ value === 'score' ? 'สเกลคะแนน 1–4' : 'มี / ไม่มี' }}</span>
      </template>
      <template #type_file="{ value }">{{ value === 'file' ? 'แนบไฟล์ (PDF/รูปภาพ)' : 'ลิงก์ URL' }}</template>
      <template #action="{ row }">
        <UDropdownMenu :items="rowMenu({ edit: () => open(row), remove: () => remove(row) })"><UButton icon="i-lucide-ellipsis" variant="ghost" /></UDropdownMenu>
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.isEdit ? 'แก้ไขตัวชี้วัด' : 'เพิ่มตัวชี้วัด'" :error="modal.error" @submit="save">
      <UFormField label="ชื่อตัวชี้วัด" class="sm:col-span-2"><UInput v-model="modal.form.name" required /></UFormField>
      <UFormField label="รายละเอียด" class="sm:col-span-2"><UTextarea v-model="modal.form.description" required /></UFormField>
      <UFormField label="น้ำหนัก"><UInput v-model.number="modal.form.weight" type="number" min="1" required /></UFormField>
      <UFormField label="หลักฐาน"><USelect v-model="modal.form.type_file" :items="evidenceOptions" /></UFormField>
      <UFormField label="รูปแบบการประเมิน" class="sm:col-span-2"><USelect v-model="modal.form.type" :items="typeOptions" :disabled="modal.isEdit" /></UFormField>

      <template v-if="modal.form.type === 'score'">
        <UFormField v-for="item in levels" :key="item.level" :label="'ระดับ ' + item.level" class="sm:col-span-2">
          <UInput v-model="item.description" :disabled="modal.isEdit" required />
        </UFormField>
      </template>
    </FormModal>
  </PageShell>
</template>
