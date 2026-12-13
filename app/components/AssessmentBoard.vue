<script setup>
const props = defineProps({
  assignId: { type: [String, Number], default: '' },
  mode: { type: String, default: 'view' },
  mock: { type: Boolean, default: false },
  start: { type: [String, Date], default: '' },
  end: { type: [String, Date], default: '' },
})
const emit = defineEmits(['changed'])

const source = computed(() => props.mock ? mockEvaluator : assessmentApi)
const { alert, confirm } = useDialog()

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

const today = dateInput(new Date())
const closedText = computed(() => {
  if (props.mode === 'view' || !props.start || !props.end) return ''
  if (today < dateInput(props.start)) return `ยังไม่ถึงช่วงการประเมิน (เริ่ม ${dateLabel(props.start)})`
  if (today > dateInput(props.end)) return `ปิดการประเมินแล้ว (สิ้นสุด ${dateLabel(props.end)}) ดูข้อมูลได้อย่างเดียว`
  return ''
})
const readonly = computed(() => locked.value || !!closedText.value)
const comLeft = computed(() => rows.value.filter(r => scoreValue(r, 'com') == null).length)
const doneCount = computed(() => rows.value.filter(r => indicatorSteps(r).every(s => s.done)).length)

const columns = computed(() => [
  { key: 'name', label: 'ตัวชี้วัด' },
  { key: 'weight', label: 'น้ำหนัก' },
  ...(props.mode === 'self' ? [{ key: 'steps', label: 'ความคืบหน้า', center: true }] : []),
  { key: 'self', label: 'คะแนนประเมินตนเอง', value: r => scoreText(r, 'self') },
  { key: 'com', label: 'คะแนนจากกรรมการ', value: r => scoreText(r, 'com') },
  { key: 'evidence', label: 'หลักฐาน' },
  ...(props.mode === 'self' ? [{ key: 'action', label: '' }] : []),
])

const savingId = ref(null)
const canScore = (col) => col === who.value && props.mode !== 'view' && !readonly.value

async function quickScore(row, value) {
  if (savingId.value) return
  savingId.value = row.id
  try {
    await source.value.giveScore(props.assignId, row.type === 'score'
      ? { indic_id: row.id, score: value }
      : { indic_id: row.id, hashIt: value })
    row[row.type === 'score' ? `${who.value}_score` : `${who.value}_bool`] = value
    emit('changed')
  } catch (e) {
    alert(errMsg(e), { title: 'บันทึกคะแนนไม่สำเร็จ', type: 'error' })
  }
  savingId.value = null
}
const levelText = (row, col) => row.levels?.find(l => l.level === scoreValue(row, col))?.description

const who = computed(() => props.mode === 'self' ? 'self' : 'com')
const modal = useFormModal(() => ({ row: null, file_url: '', newDetail: '' }))

function edit(row) {
  modal.show({ row, file_url: row.evidence?.file_url || '', newDetail: '' })
}

function scoreOptions(row) {
  if (!row) return []
  if (row.type === 'boolean') return [{ label: 'มี', value: 'มี' }, { label: 'ไม่มี', value: 'ไม่มี' }]
  return row.levels.map(l => ({ label: `ระดับ ${l.level}`, description: l.description, value: l.level }))
}

async function save() {
  const { row, file_url } = modal.form
  try {
    if (row.type_file === 'url' && file_url && file_url !== row.evidence?.file_url) await indicatorApi.saveEvidenceUrl(row.id, file_url)
    const detail = modal.form.newDetail?.trim()
    if (detail) await assessmentApi.addDetail(props.assignId, row.id, detail)
    modal.close()
    await load()
    emit('changed')
  } catch (e) {
    modal.error = errMsg(e)
  }
}

const uploading = ref(false)
async function saveEvidence(fileOrUrl) {
  const row = modal.form.row
  modal.error = ''
  uploading.value = true
  try {
    if (typeof fileOrUrl === 'string') await indicatorApi.saveEvidenceUrl(row.id, fileOrUrl)
    else await indicatorApi.saveEvidenceFile(row.id, fileOrUrl)
    await refreshModalRow()
    emit('changed')
    alert('บันทึกหลักฐานแล้ว', { type: 'success' })
  } catch (e) {
    modal.error = errMsg(e)
  }
  uploading.value = false
  if (fileInput.value) fileInput.value.value = ''
}

async function addDetail() {
  const text = modal.form.newDetail.trim()
  if (!text) return
  try {
    await assessmentApi.addDetail(props.assignId, modal.form.row.id, text)
    modal.form.newDetail = ''
    await refreshModalRow()
    emit('changed')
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
  if (!await confirm('ไฟล์หรือลิงก์หลักฐานนี้จะถูกลบ', { title: 'ลบหลักฐาน?', type: 'error', okLabel: 'ลบ' })) return
  try {
    await indicatorApi.removeEvidence(modal.form.row.id)
    modal.form.file_url = ''
    await refreshModalRow()
    emit('changed')
  } catch (e) {
    modal.error = errMsg(e)
  }
}

async function refreshModalRow() {
  await load()
  modal.form.row = rows.value.find(r => r.id === modal.form.row.id)
}

const review = reactive({ comment: '', sign_file: '' })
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
  if (comLeft.value) {
    alert(`ยังไม่ได้ให้คะแนนอีก ${comLeft.value} ข้อ จาก ${rows.value.length} ข้อ`, { title: 'ให้คะแนนให้ครบก่อนส่งผล', type: 'warning' })
    return
  }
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
    <UAlert v-if="closedText" color="warning" variant="soft" icon="i-lucide-calendar-x" :description="closedText" class="print:hidden" />

    <section class="grid gap-4 sm:grid-cols-3">
      <div class="card p-4">
        <p class="muted">{{ mode === 'self' ? 'ตัวชี้วัดที่ทำครบแล้ว' : mode === 'com' ? 'ให้คะแนนแล้ว' : 'จำนวนตัวชี้วัด' }}</p>
        <p class="big-number">{{ mode === 'self' ? `${doneCount} / ${rows.length}` : mode === 'com' ? `${rows.length - comLeft} / ${rows.length}` : rows.length }}</p>
        <UProgress v-if="mode !== 'view'" :model-value="rows.length ? (mode === 'self' ? doneCount : rows.length - comLeft) / rows.length * 100 : 0" size="sm" class="mt-2" />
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
        <div class="mx-auto w-max">
          <div class="flex items-start">
            <template v-for="(step, i) in indicatorSteps(row)" :key="step.label">
              <div v-if="i" class="mt-2.5 h-0.5 w-5" :class="step.done && indicatorSteps(row)[i - 1].done ? 'bg-green-600' : 'bg-gray-200'" />
              <UTooltip :text="`${step.label}: ${step.done ? 'ทำแล้ว' : 'ยังไม่ทำ'}`">
                <div class="flex w-14 flex-col items-center gap-1">
                  <span class="flex size-5 items-center justify-center rounded-full" :class="step.done ? 'bg-green-600 text-white' : 'border-2 border-gray-300 bg-white'">
                    <UIcon v-if="step.done" name="i-lucide-check" class="size-3" />
                  </span>
                  <span class="text-[11px] leading-none" :class="step.done ? 'text-green-700' : 'text-gray-400'">{{ step.short }}</span>
                </div>
              </UTooltip>
            </template>
          </div>
        </div>
      </template>
      <template v-for="col in ['self', 'com']" :key="col" #[col]="{ row }">
        <div v-if="canScore(col)" class="w-max max-w-52 whitespace-normal">
          <div class="flex gap-1.5">
            <UTooltip v-for="opt in scoreOptions(row)" :key="opt.value" :text="opt.description || opt.label">
              <button type="button" :disabled="savingId === row.id"
                class="h-8 rounded-full border text-sm transition disabled:opacity-50"
                :class="[row.type === 'score' ? 'w-8' : 'px-3', scoreValue(row, col) === opt.value ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-primary']"
                @click="quickScore(row, opt.value)">
                {{ row.type === 'score' ? opt.value : opt.label }}
              </button>
            </UTooltip>
          </div>
          <p class="mt-1 text-[11px] leading-tight text-gray-500">{{ savingId === row.id ? 'กำลังบันทึก…' : levelText(row, col) || (scoreValue(row, col) == null ? 'ยังไม่ประเมิน' : '') }}</p>
        </div>
        <div v-else class="max-w-52 whitespace-normal">
          <p>{{ scoreText(row, col) }}</p>
          <p v-if="levelText(row, col)" class="text-[11px] leading-tight text-gray-500">{{ levelText(row, col) }}</p>
        </div>
      </template>
      <template #evidence="{ row }">
        <a v-if="evidenceLink(row.evidence)" :href="evidenceLink(row.evidence)" target="_blank" class="text-primary underline">
          {{ row.evidence.file_url ? 'เปิดลิงก์' : 'เปิดไฟล์' }}
        </a>
        <span v-else class="muted">ไม่มีหลักฐาน</span>
      </template>
      <template #action="{ row }">
        <UButton color="neutral" label="หลักฐาน / รายละเอียด" icon="i-lucide-paperclip" size="xs" variant="outline" class="print:hidden" :disabled="readonly" @click="edit(row)" />
      </template>
    </TableCard>

    <section v-if="mode !== 'self'" class="card space-y-4 p-4">
      <h2 class="subtitle">ความคิดเห็นสรุปและลงนาม</h2>
      <UFormField label="ความคิดเห็นสรุปโดยภาพรวม">
        <UTextarea v-model="review.comment" :rows="3" maxlength="255" :disabled="mode === 'view' || readonly" />
      </UFormField>
      <UFormField label="ลงนาม (พิมพ์ชื่อ-นามสกุล)">
        <UInput v-if="mode === 'com' && !readonly" v-model="review.sign_file" maxlength="100" placeholder="เช่น สมชาย ใจดี" class="print:hidden" />
        <p class="signature mt-2">{{ review.sign_file ? `( ${review.sign_file} )` : 'ยังไม่ได้ลงนาม' }}</p>
      </UFormField>
      <div v-if="mode === 'com' && !readonly" class="flex flex-wrap items-center gap-2 print:hidden">
        <UButton color="neutral" label="บันทึกร่าง" variant="outline" @click="saveReview" />
        <UButton label="ยืนยันและส่งผลการประเมิน" icon="i-lucide-send" color="primary" @click="submit" />
        <span v-if="comLeft" class="text-xs text-amber-600">ยังไม่ได้ให้คะแนนอีก {{ comLeft }} ข้อ</span>
      </div>
      <UAlert v-if="locked" color="success" variant="soft" description="ยืนยันส่งผลการประเมินแล้ว ไม่สามารถแก้ไขได้" />
    </section>

    <section v-if="mode === 'self'" class="card space-y-3 p-4">
      <h2 class="subtitle">ความคิดเห็นจากกรรมการ</h2>
      <p v-if="!data.reviews?.length" class="muted">ยังไม่มีกรรมการยืนยันผลการประเมิน</p>
      <div v-for="r in data.reviews" :key="r.assign_id" class="rounded-lg border border-gray-100 p-3">
        <p class="text-sm font-medium">{{ fullName(r.fname, r.lname) }} <span class="muted">· {{ r.position }}</span></p>
        <p class="mt-1 text-sm text-gray-700">{{ r.comment }}</p>
        <p v-if="r.sign_file" class="signature mt-2">( {{ r.sign_file }} )</p>
      </div>
    </section>

    <FormModal v-model:open="modal.open" :title="modal.form.row?.name || 'การประเมิน'" :description="modal.form.row?.description" :error="modal.error" submit-label="เสร็จสิ้น" cancel-label="ปิด" @submit="save">
      <template v-if="modal.form.row">
        <template v-if="mode === 'self'">
          <section class="space-y-2 sm:col-span-2">
            <h3 class="subtitle">1. หลักฐาน</h3>
            <template v-if="modal.form.row.type_file === 'url'">
              <p class="muted">วางลิงก์ที่กรรมการเปิดดูได้ เช่น Google Drive</p>
              <div class="flex gap-2">
                <UInput v-model="modal.form.file_url" icon="i-lucide-link" placeholder="https://" class="flex-1" @keydown.enter.prevent="modal.form.file_url && saveEvidence(modal.form.file_url)" />
                <UButton color="neutral" label="บันทึกลิงก์" variant="outline" :loading="uploading"
                  :disabled="!modal.form.file_url?.trim() || modal.form.file_url === modal.form.row.evidence?.file_url" @click="saveEvidence(modal.form.file_url)" />
              </div>
              <div v-if="modal.form.row.evidence" class="flex gap-3 text-xs">
                <a :href="evidenceLink(modal.form.row.evidence)" target="_blank" class="text-primary underline">เปิดลิงก์ที่บันทึกไว้</a>
                <button type="button" class="text-red-600 hover:underline" @click="removeEvidence">ลบลิงก์</button>
              </div>
            </template>
            <template v-else>
              <p class="muted">ไฟล์ PDF หรือรูปภาพ 1 ไฟล์ เลือกแล้วอัปโหลดทันที (เลือกใหม่จะแทนที่ไฟล์เดิม)</p>
              <input ref="fileInput" type="file" accept=".pdf,image/*" class="hidden" @change="$event.target.files[0] && saveEvidence($event.target.files[0])">
              <div v-if="modal.form.row.evidence" class="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
                <UIcon name="i-lucide-file-check" class="size-6 shrink-0 text-green-600" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm">{{ modal.form.row.evidence.file_path }}</p>
                  <p class="muted">{{ uploading ? 'กำลังอัปโหลด…' : 'อัปโหลดแล้ว' }}</p>
                </div>
                <UButton color="neutral" icon="i-lucide-eye" label="เปิด" size="xs" variant="ghost" :to="evidenceLink(modal.form.row.evidence)" target="_blank" />
                <UButton color="neutral" icon="i-lucide-repeat" label="เปลี่ยน" size="xs" variant="outline" :loading="uploading" @click="fileInput.click()" />
                <UButton icon="i-lucide-trash-2" size="xs" color="error" variant="ghost" aria-label="ลบ" @click="removeEvidence" />
              </div>
              <button v-else type="button" :disabled="uploading" class="flex w-full flex-col items-center gap-1 rounded-lg border-2 border-dashed border-gray-200 p-5 text-sm text-gray-500 transition hover:border-gray-400 hover:bg-gray-50 disabled:opacity-50" @click="fileInput.click()">
                <UIcon :name="uploading ? 'i-lucide-loader-circle' : 'i-lucide-upload'" class="size-6" :class="{ 'animate-spin': uploading }" />
                <span>{{ uploading ? 'กำลังอัปโหลด…' : 'คลิกเพื่อเลือกไฟล์' }}</span>
              </button>
            </template>
          </section>

          <section class="space-y-2 sm:col-span-2">
            <h3 class="subtitle">2. รายละเอียดประกอบ</h3>
            <p class="muted">อธิบายสิ่งที่ทำ เพิ่มได้หลายข้อ พิมพ์แล้วกด Enter หรือปุ่ม "เพิ่ม" จะบันทึกทันที</p>
            <ol v-if="modal.form.row.details?.length" class="divide-y divide-gray-100 rounded-lg border border-gray-200">
              <li v-for="(d, i) in modal.form.row.details" :key="d.id" class="group flex items-start gap-2 px-3 py-2 text-sm">
                <span class="w-5 shrink-0 text-gray-400">{{ i + 1 }}.</span>
                <span class="flex-1 break-words">{{ d.detail }}</span>
                <UButton icon="i-lucide-trash-2" size="xs" color="error" variant="ghost" class="opacity-50 group-hover:opacity-100" aria-label="ลบรายละเอียด" @click="removeDetail(d)" />
              </li>
            </ol>
            <div class="flex gap-2">
              <UInput v-model="modal.form.newDetail" placeholder="พิมพ์รายละเอียด…" class="flex-1" @keydown.enter.prevent="addDetail" />
              <UButton color="neutral" label="เพิ่ม" icon="i-lucide-plus" variant="outline" :disabled="!modal.form.newDetail?.trim()" @click="addDetail" />
            </div>
          </section>
        </template>
      </template>
    </FormModal>
  </div>
</template>
