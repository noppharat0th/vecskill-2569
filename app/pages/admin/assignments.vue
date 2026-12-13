<script setup>
definePageMeta({ layout: 'dashboard' })

const assignments = useList(() => assignmentApi.list(evalFilter.value ? { eval_id: evalFilter.value } : {}))
const evaluations = useList(evaluationApi.list)
const users = useList(userApi.list)
const evalFilter = ref(undefined)

onMounted(() => {
  assignments.load()
  evaluations.load()
  users.load()
})
watch(evalFilter, assignments.load)

const evaluationOptions = computed(() => evaluations.rows.map(e => ({ label: e.title, value: e.id })))
const userOptions = role => users.rows.filter(u => u.role === role).map(u => ({ label: `${fullName(u.fname, u.lname)}`, value: u.id }))
const positionOptions = ['ประธาน', 'กรรมการร่วม', 'กรรมการ', 'เลขานุการ']

const columns = [
  { key: 'evaluation_title', label: 'หัวข้อการประเมิน', wrap: true },
  { key: 'evaluator', label: 'กรรมการผู้ประเมิน', value: r => personName(r, 'evaluator') },
  { key: 'evaluatee', label: 'ผู้รับการประเมิน', value: r => personName(r, 'evaluatee') },
  { key: 'position', label: 'บทบาท' },
  { key: 'self_progress', label: 'บันทึกตนเองแล้ว', value: r => r.self_progress + '%' },
  { key: 'com_status', label: 'สถานะกรรมการ', value: r => comStatusLabel(r.com_status) },
  { key: 'action', label: '' },
]

const modal = useFormModal(() => ({ eval_id: undefined, evaluator_id: undefined, evaluatee_id: undefined, position: 'กรรมการ' }))
const { confirm, alert } = useDialog()

function edit(row) {
  modal.show({ id: row.id, eval_id: row.eval_id, evaluator_id: row.evaluator_id, evaluatee_id: row.evaluatee_id, position: row.position })
}

async function save() {
  const f = modal.form
  try {
    if (modal.isEdit) await assignmentApi.update(f.id, f)
    else await assignmentApi.create(f)
    alert('บันทึกการมอบหมายแล้ว', { title: modal.isEdit ? 'แก้ไขการมอบหมายแล้ว' : 'มอบหมายกรรมการแล้ว', type: 'success' })
    modal.close()
    assignments.load()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function remove(row) {
  if (!await confirm('การมอบหมายนี้และคะแนนทั้งหมดจะถูกลบ', { title: 'ลบการมอบหมาย?', type: 'error', okLabel: 'ลบ' })) return
  try {
    await assignmentApi.remove(row.id)
    alert('ลบการมอบหมายแล้ว', { title: 'ลบแล้ว', type: 'success' })
    assignments.load()
  } catch (e) {
    alert(errMsg(e), { title: 'ลบไม่สำเร็จ', type: 'error' })
  }
}
</script>

<template>
  <PageShell title="มอบหมายกรรมการ">
    <template #actions>
      <UButton label="มอบหมายกรรมการ" icon="i-lucide-plus" @click="modal.show()" />
    </template>

    <UAlert v-if="assignments.error || evaluations.error || users.error" color="error" variant="soft"
      :description="assignments.error || evaluations.error || users.error" />

    <TableCard :rows="assignments.rows" :columns="columns" :loading="assignments.loading">
      <template #filters>
        <USelect v-model="evalFilter" :items="evaluationOptions" placeholder="ทุกหัวข้อการประเมิน" size="sm" class="w-56" />
        <UButton color="neutral" v-if="evalFilter" icon="i-lucide-x" size="xs" variant="ghost" @click="evalFilter = undefined" />
      </template>
      <template #com_status="{ row, value }"><span :class="statusBadge(row.com_status)">{{ value }}</span></template>
      <template #action="{ row }">
        <UDropdownMenu :items="rowMenu({ edit: () => edit(row), remove: () => remove(row) })"><UButton color="neutral" icon="i-lucide-ellipsis" variant="ghost" /></UDropdownMenu>
      </template>
    </TableCard>

    <FormModal v-model:open="modal.open" :title="modal.isEdit ? 'แก้ไขการมอบหมาย' : 'มอบหมายกรรมการ'" :error="modal.error" @submit="save">
      <UFormField label="หัวข้อการประเมิน" class="sm:col-span-2">
        <USelect v-model="modal.form.eval_id" :items="evaluationOptions" placeholder="เลือกหัวข้อการประเมิน" />
      </UFormField>
      <UFormField label="กรรมการผู้ประเมิน">
        <USelect v-model="modal.form.evaluator_id" :items="userOptions('evaluator')" placeholder="เลือกกรรมการ" />
      </UFormField>
      <UFormField label="ผู้รับการประเมิน">
        <USelect v-model="modal.form.evaluatee_id" :items="userOptions('evaluatee')" placeholder="เลือกผู้รับการประเมิน" />
      </UFormField>
      <UFormField label="บทบาท" class="sm:col-span-2">
        <USelect v-model="modal.form.position" :items="positionOptions" />
      </UFormField>
    </FormModal>
  </PageShell>
</template>
