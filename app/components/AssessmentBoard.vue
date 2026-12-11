<script setup>
// ตารางการประเมินของ 1 assignment
// mode: 'self' = ผู้รับการประเมิน, 'com' = กรรมการ, 'view' = admin ดูรายงาน
const props = defineProps({
  assignId: { type: [String, Number], default: '' },
  mode: { type: String, default: 'view' },
  mock: { type: Boolean, default: false }, // ใช้ mock data ฝั่ง frontend (utils/mock.ts)
})
const emit = defineEmits(['changed'])

const source = computed(() => props.mock ? mockEvaluator : assessmentApi)
const { alert, confirm } = useDialog()

// ---------- โหลดข้อมูล ----------
const data = ref({ indicators: [], review: null, submitted: false, reviews: [] })
const loading = ref(false)
const error = ref('')

async function load() {
  if (!props.assignId) return
  loading.value = true
  error.value = ''
  try {
    data.value = await source.value.detail(props.assignId)
    review.comment = data.value.review?.comment || ''
    review.sign_file = data.value.review?.sign_file || ''
  } catch (e) {
    error.value = errMsg(e)
  }
  loading.value = false
}
watch(() => props.assignId, load, { immediate: true })

const rows = computed(() => data.value.indicators)
const locked = computed(() => props.mode === 'com' && data.value.submitted)
const doneCount = computed(() => rows.value.filter(r => indicatorSteps(r).every(s => s.done)).length)

// ---------- ตาราง ----------
const columns = computed(() => [
  { key: 'name', label: 'ตัวชี้วัด' },
  { key: 'weight', label: 'น้ำหนัก' },
  ...(props.mode === 'self' ? [{ key: 'steps', label: 'ความคืบหน้า' }] : []),
  { key: 'self', label: 'คะแนนประเมินตนเอง', value: r => scoreText(r, 'self') },
  { key: 'com', label: 'คะแนนจากกรรมการ', value: r => scoreText(r, 'com') },
  { key: 'evidence', label: 'หลักฐาน' },
  ...(props.mode === 'view' || locked.value ? [] : [{ key: 'action', label: '' }]),
])

// ---------- ฟอร์มให้คะแนนรายตัวชี้วัด ----------
const who = computed(() => props.mode === 'self' ? 'self' : 'com')
const modal = useFormModal(() => ({ row: null, score: undefined, file_url: '', file: null, newDetail: '' }))

function edit(row) {
  const current = row.type === 'score' ? row[`${who.value}_score`] : row[`${who.value}_bool`]
  modal.show({ row, score: current ?? undefined, file_url: row.evidence?.file_url || '', file: null, newDetail: '' })
}

function scoreOptions(row) {
  if (!row) return []
  if (row.type === 'boolean') return ['มี', 'ไม่มี']
  return row.levels.map(l => ({ label: `${l.level} – ${l.description}`, value: l.level }))
}

async function save() {
  const { row, score, file_url, file } = modal.form
  try {
    if (score !== undefined && score !== null && score !== '') {
      await source.value.giveScore(props.assignId, row.type === 'score'
        ? { indic_id: row.id, score: Number(score) }
        : { indic_id: row.id, hashIt: score })
    }
    if (props.mode === 'self') {
      if (row.type_file === 'url' && file_url && file_url !== row.evidence?.file_url) await indicatorApi.saveEvidenceUrl(row.id, file_url)
      if (row.type_file === 'file' && file) await indicatorApi.saveEvidenceFile(row.id, file)
    }
    alert(`บันทึก "${row.name}" แล้ว`, { title: 'บันทึกแล้ว', type: 'success' })
    modal.close()
    await load()
    emit('changed')
  } catch (e) {
    modal.error = errMsg(e)
  }
}

// รายละเอียดประกอบ (ผู้รับการประเมิน เพิ่มได้หลายรายการ)
async function addDetail() {
  const text = modal.form.newDetail.trim()
  if (!text) return
  try {
    await assessmentApi.addDetail(props.assignId, modal.form.row.id, text)
    modal.form.newDetail = ''
    await refreshModalRow()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function removeDetail(detail) {
  try {
    await assessmentApi.removeDetail(props.assignId, detail.id)
    await refreshModalRow()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function removeEvidence() {
  try {
    await indicatorApi.removeEvidence(modal.form.row.id)
    modal.form.file_url = ''
    await refreshModalRow()
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function refreshModalRow() {
  await load()
  modal.form.row = rows.value.find(r => r.id === modal.form.row.id)
}

// ---------- ความคิดเห็นสรุป + ลงนาม + ยืนยันส่ง (กรรมการ) ----------
const review = reactive({ comment: '', sign_file: '' }) // sign_file = ชื่อผู้ลงนาม (ข้อความ)
const fileInput = ref(null)

async function saveReview() {
  try {
    await source.value.saveReview(props.assignId, { ...review })
    alert('บันทึกร่างความคิดเห็นและลายเซ็นแล้ว', { title: 'บันทึกร่างแล้ว', type: 'success' })
    await load()
    emit('changed')
  } catch (e) {
    alert(errMsg(e), { title: 'บันทึกไม่สำเร็จ', type: 'error' })
  }
}

async function submit() {
  if (!await confirm('หลังยืนยันแล้วจะแก้ไขคะแนน ความคิดเห็น และลายเซ็นไม่ได้อีก', { title: 'ยืนยันและส่งผลการประเมิน?', okLabel: 'ยืนยันส่งผล' })) return
  try {
    await source.value.saveReview(props.assignId, { ...review })
    await source.value.submit(props.assignId)
    alert('ส่งผลการประเมินเรียบร้อยแล้ว', { title: 'ยืนยันผลแล้ว', type: 'success' })
    await load()
    emit('changed')
  } catch (e) {
    alert(errMsg(e), { title: 'ส่งผลไม่สำเร็จ', type: 'error' })
  }
}
</script>

<template>
  <div class="space-y-4">
    <UAlert v-if="error" color="error" variant="soft" :description="error" />

    <!-- สรุปภาพรวม -->
    <section class="grid gap-4 sm:grid-cols-3">
      <div class="card p-4">
        <p class="muted">{{ mode === 'self' ? 'ตัวชี้วัดที่ทำครบแล้ว' : 'จำนวนตัวชี้วัด' }}</p>
        <p class="big-number">{{ mode === 'self' ? `${doneCount} / ${rows.length}` : rows.length }}</p>
        <UProgress v-if="mode === 'self'" :model-value="rows.length ? doneCount / rows.length * 100 : 0" size="sm" class="mt-2" />
      </div>
      <div class="card p-4">
        <p class="muted">คะแนนประเมินตนเอง</p>
        <p class="big-number">{{ totalPercent(rows, 'self') }}%</p>
      </div>
      <div class="card p-4">
        <p class="muted">คะแนนจากกรรมการ <span v-if="mode !== 'self'" :class="statusBadge(data.submitted ? 'completed' : 'in_progress')">{{ data.submitted ? 'ยืนยันผลแล้ว' : 'บันทึกร่าง' }}</span></p>
        <p class="big-number">{{ totalPercent(rows, 'com') }}%</p>
      </div>
    </section>

    <!-- ตารางตัวชี้วัด -->
    <TableCard :rows="rows" :columns="columns" :loading="loading" label="indicators"
      :empty-text="assignId ? 'ยังไม่มีตัวชี้วัดในหัวข้อนี้' : 'กรุณาเลือกรายการ'">
      <template #name="{ row }">
        <div class="min-w-56 whitespace-normal">
          <p class="font-medium text-gray-900">{{ row.name }}</p>
          <p class="muted">{{ row.description }}</p>
          <ul v-if="row.details?.length" class="mt-1 list-disc pl-4 text-xs text-gray-600">
            <li v-for="d in row.details" :key="d.id">{{ d.detail }}</li>
          </ul>
        </div>
      </template>
      <template #steps="{ row }">
        <div class="flex gap-1">
          <UTooltip v-for="step in indicatorSteps(row)" :key="step.label" :text="step.label">
            <span class="flex size-5 items-center justify-center rounded-full" :class="step.done ? 'bg-gray-900 text-white' : 'border-2 border-gray-200'">
              <UIcon v-if="step.done" name="i-lucide-check" class="size-3" />
            </span>
          </UTooltip>
        </div>
      </template>
      <template #evidence="{ row }">
        <a v-if="evidenceLink(row.evidence)" :href="evidenceLink(row.evidence)" target="_blank" class="text-blue-600 underline">
          {{ row.evidence.file_url ? 'เปิดลิงก์' : 'เปิดไฟล์' }}
        </a>
        <span v-else class="muted">ไม่มีหลักฐาน</span>
      </template>
      <template #action="{ row }">
        <UButton :label="mode === 'self' ? 'ประเมินตนเอง' : 'ให้คะแนน'" size="xs" variant="outline" class="print:hidden" @click="edit(row)" />
      </template>
    </TableCard>

    <!-- กรรมการ: ความคิดเห็นสรุป + ลายเซ็น + ยืนยันส่ง / admin: ดูอย่างเดียว -->
    <section v-if="mode !== 'self'" class="card space-y-4 p-4">
      <h2 class="subtitle">ความคิดเห็นสรุปและลงนาม</h2>
      <UFormField label="ความคิดเห็นสรุปโดยภาพรวม">
        <UTextarea v-model="review.comment" :rows="3" maxlength="255" :disabled="mode === 'view' || locked" />
      </UFormField>
      <UFormField label="ลงนาม (พิมพ์ชื่อ-นามสกุล)">
        <UInput v-if="mode === 'com' && !locked" v-model="review.sign_file" maxlength="100" placeholder="เช่น สมชาย ใจดี" class="print:hidden" />
        <p class="signature mt-2">{{ review.sign_file ? `( ${review.sign_file} )` : 'ยังไม่ได้ลงนาม' }}</p>
      </UFormField>
      <div v-if="mode === 'com' && !locked" class="flex gap-2 print:hidden">
        <UButton label="บันทึกร่าง" variant="outline" @click="saveReview" />
        <UButton label="ยืนยันและส่งผลการประเมิน" icon="i-lucide-send" color="primary" @click="submit" />
      </div>
      <UAlert v-if="locked" color="success" variant="soft" description="ยืนยันส่งผลการประเมินแล้ว ไม่สามารถแก้ไขได้" />
    </section>

    <!-- ผู้รับการประเมิน: ความคิดเห็นของกรรมการ (เฉพาะที่ยืนยันส่งแล้ว) -->
    <section v-if="mode === 'self'" class="card space-y-3 p-4">
      <h2 class="subtitle">ความคิดเห็นจากกรรมการ</h2>
      <p v-if="!data.reviews?.length" class="muted">ยังไม่มีกรรมการยืนยันผลการประเมิน</p>
      <div v-for="r in data.reviews" :key="r.assign_id" class="rounded-lg border border-gray-100 p-3">
        <p class="text-sm font-medium">{{ fullName(r.fname, r.lname) }} <span class="muted">· {{ r.position }}</span></p>
        <p class="mt-1 text-sm text-gray-700">{{ r.comment }}</p>
        <p v-if="r.sign_file" class="signature mt-2">( {{ r.sign_file }} )</p>
      </div>
    </section>

    <!-- ฟอร์มรายตัวชี้วัด -->
    <FormModal v-model:open="modal.open" :title="modal.form.row?.name || 'การประเมิน'" :description="modal.form.row?.description" :error="modal.error" @submit="save">
      <!-- กรรมการ: ข้อมูลจากผู้รับการประเมิน -->
      <dl v-if="mode === 'com' && modal.form.row" class="info-box sm:col-span-2">
        <dt>คะแนนประเมินตนเอง</dt>
        <dd>{{ scoreText(modal.form.row, 'self') }}</dd>
        <dt>หลักฐาน</dt>
        <dd>
          <a v-if="evidenceLink(modal.form.row.evidence)" :href="evidenceLink(modal.form.row.evidence)" target="_blank" class="break-all text-blue-600 underline">{{ evidenceName(modal.form.row.evidence) }}</a>
          <span v-else class="text-gray-500">ไม่มีหลักฐาน</span>
        </dd>
        <dt>รายละเอียดประกอบ</dt>
        <dd>
          <ul v-if="modal.form.row.details?.length" class="list-disc pl-4">
            <li v-for="d in modal.form.row.details" :key="d.id">{{ d.detail }}</li>
          </ul>
          <span v-else class="text-gray-500">ไม่มีรายละเอียด</span>
        </dd>
      </dl>

      <UFormField :label="mode === 'self' ? 'คะแนนประเมินตนเอง' : 'คะแนนจากกรรมการ'" class="sm:col-span-2">
        <USelect v-model="modal.form.score" :items="scoreOptions(modal.form.row)" placeholder="เลือกคะแนน" />
      </UFormField>

      <template v-if="mode === 'self'">
        <UFormField v-if="modal.form.row?.type_file === 'url'" label="ลิงก์หลักฐาน" class="sm:col-span-2">
          <UInput v-model="modal.form.file_url" placeholder="https://" />
        </UFormField>
        <UFormField v-else label="ไฟล์หลักฐาน (PDF / รูปภาพ)" class="sm:col-span-2">
          <input ref="fileInput" type="file" accept=".pdf,image/*" class="hidden" @change="modal.form.file = $event.target.files[0] || null">
          <div class="flex flex-wrap items-center gap-3">
            <UButton label="เลือกไฟล์" icon="i-lucide-upload" variant="outline" @click="fileInput.click()" />
            <span class="text-sm text-gray-600">{{ modal.form.file?.name || modal.form.row?.evidence?.file_path || 'ยังไม่ได้เลือกไฟล์' }}</span>
          </div>
        </UFormField>
        <UButton v-if="modal.form.row?.evidence" label="ลบหลักฐาน" icon="i-lucide-trash-2" color="error" variant="ghost"
          class="justify-self-start" @click="removeEvidence" />

        <UFormField label="รายละเอียดประกอบการประเมิน (เพิ่มได้หลายรายการ)" class="sm:col-span-2">
          <ul class="space-y-1">
            <li v-for="d in modal.form.row?.details" :key="d.id" class="flex items-start justify-between gap-2 rounded bg-gray-50 px-2 py-1 text-sm">
              <span>{{ d.detail }}</span>
              <UButton icon="i-lucide-x" size="xs" variant="ghost" @click="removeDetail(d)" />
            </li>
          </ul>
          <div class="mt-2 flex gap-2">
            <UInput v-model="modal.form.newDetail" placeholder="พิมพ์รายละเอียด…" class="flex-1" @keydown.enter.prevent="addDetail" />
            <UButton label="เพิ่ม" icon="i-lucide-plus" variant="outline" @click="addDetail" />
          </div>
        </UFormField>
      </template>
    </FormModal>
  </div>
</template>
