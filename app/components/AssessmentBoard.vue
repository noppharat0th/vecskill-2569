<script setup>
import { ask } from '~/utils/api'
import { steps } from '~/utils/helpers'
const props = defineProps({
  assignId: [Number, String],
  mode: String,
  start: [String, Date],
  end: [String, Date],
})
const emit = defineEmits(['changed'])

const data = ref({ indicators: [], reviews: [] })
const review = ref({ comment: '', sign_file: '' })
const signatureFile = ref(null)
const signatureInput = ref(null)

async function load() {
  data.value = await api('GET', '/assignments/' + props.assignId + '/assessments')
  if (data.value.review) review.value = { comment: data.value.review.comment, sign_file: data.value.review.sign_file }
}
watch(() => props.assignId, load, { immediate: true })

const rows = computed(() => data.value.indicators)
const who = computed(() => props.mode === 'self' ? 'self' : 'com')
const locked = computed(() => props.mode === 'com' && data.value.submitted)

const closedText = computed(() => {
  if (props.mode === 'view' || !props.start) return ''
  const today = dateInput(new Date())
  if (today < dateInput(props.start)) return 'ยังไม่ถึงช่วงการประเมิน (เริ่ม ' + dateText(props.start) + ')'
  if (today > dateInput(props.end)) return 'ปิดการประเมินแล้ว (สิ้นสุด ' + dateText(props.end) + ') ดูข้อมูลได้อย่างเดียว'
  return ''
})
const readonly = computed(() => locked.value || !!closedText.value)

const comDone = computed(() => rows.value.filter(r => scoreOf(r, 'com') != null).length)
const selfDone = computed(() => rows.value.filter(r => steps(r).every(s => s.done)).length)
const doneCount = computed(() => props.mode === 'self' ? selfDone.value : comDone.value)

function canScore(col) {
  return col === who.value && props.mode !== 'view' && !readonly.value
}

function options(row) {
  if (row.type === 'boolean') return ['มี', 'ไม่มี']
  return [1, 2, 3, 4]
}

function levelText(row, col) {
  const level = row.levels.find(l => l.level === scoreOf(row, col))
  return level ? level.description : ''
}

const columns = computed(() => {
  const list = [
    { key: 'name', label: 'ตัวชี้วัด' },
    { key: 'weight', label: 'น้ำหนัก' },
  ]
  if (props.mode === 'self') list.push({ key: 'steps', label: 'ความคืบหน้า', center: true })
  list.push({ key: 'self', label: 'คะแนนประเมินตนเอง' })
  list.push({ key: 'com', label: 'คะแนนจากกรรมการ' })
  list.push({ key: 'evidence', label: 'หลักฐาน' })
  if (props.mode === 'self') list.push({ key: 'action', label: '' })
  return list
})

async function giveScore(row, value) {
  const body = { indic_id: row.id }
  if (row.type === 'score') body.score = value
  else body.hashIt = value
  await api('POST', '/assessments/' + props.assignId + '/give-score', body)
  await load()
  emit('changed')
}

async function saveReview() {
  await api('PUT', '/assignments/' + props.assignId + '/review', reviewFormData())
  signatureFile.value = null
  if (signatureInput.value) signatureInput.value.value = ''
  await load()
  notify('บันทึกร่างแล้ว')
  emit('changed')
}

function reviewFormData() {
  const form = new FormData()
  form.append('comment', review.value.comment)
  if (signatureFile.value) form.append('file', signatureFile.value)
  return form
}

function selectSignature(event) {
  signatureFile.value = event.target.files?.[0] || null
}

async function submit() {
  if (comDone.value < rows.value.length) return notify('ให้คะแนนให้ครบก่อนส่งผล', 'error')
  if (!await ask('ยืนยันส่งผลการประเมินหรือไม่?')) return
  await api('PUT', '/assignments/' + props.assignId + '/review', reviewFormData())
  signatureFile.value = null
  if (signatureInput.value) signatureInput.value.value = ''
  await api('POST', '/assessments/' + props.assignId + '/submit')
  notify('ส่งผลการประเมินแล้ว')
  await load()
  emit('changed')
}

const editing = ref(null)
const fileUrl = ref('')
const newDetail = ref('')
const fileInput = ref(null)

function openEdit(row) {
  editing.value = row
  fileUrl.value = row.evidence ? row.evidence.file_url : ''
  newDetail.value = ''
}

async function refresh() {
  await load()
  editing.value = rows.value.find(r => r.id === editing.value.id)
  emit('changed')
}

async function uploadFile(event) {
  const form = new FormData()
  form.append('file', event.target.files[0])
  event.target.value = ''
  await api('POST', '/indicators/' + editing.value.id + '/evidence', form)
  notify('บันทึกแล้ว')
  refresh()
}

async function saveUrl() {
  await api('POST', '/indicators/' + editing.value.id + '/evidence', { file_url: fileUrl.value })
  notify('บันทึกแล้ว')
  refresh()
}

async function removeEvidence() {
  if (!await ask()) return
  await api('DELETE', '/indicators/' + editing.value.id + '/evidence')
  notify('ลบแล้ว')
  fileUrl.value = ''
  refresh()
}

async function addDetail() {
  if (!newDetail.value.trim()) return
  await api('POST', '/assignments/' + props.assignId + '/details', { indic_id: editing.value.id, detail: newDetail.value })
  newDetail.value = ''
  refresh()
}

async function removeDetail(detail) {
  if (!await ask()) return
  await api('DELETE', '/assignments/' + props.assignId + '/details/' + detail.id)
  notify('ลบแล้ว')
  refresh()
}
</script>

<template>
  <div class="space-y-4">
    <UAlert v-if="closedText" color="warning" variant="soft" icon="i-lucide-calendar-x" :description="closedText" class="print:hidden" />

    <section class="grid gap-4 sm:grid-cols-3">
      <div class="card p-4">
        <p class="muted">{{ mode === 'self' ? 'ตัวชี้วัดที่ทำครบแล้ว' : mode === 'com' ? 'ให้คะแนนแล้ว' : 'จำนวนตัวชี้วัด' }}</p>
        <p class="big-number">{{ mode === 'view' ? rows.length : doneCount + ' / ' + rows.length }}</p>
        <UProgress v-if="mode !== 'view'" :model-value="rows.length ? doneCount / rows.length * 100 : 0" size="sm" class="mt-2" />
      </div>
      <div class="card p-4">
        <p class="muted">คะแนนประเมินตนเอง</p>
        <p class="big-number">{{ totalPercent(rows, 'self') }}%</p>
      </div>
      <div class="card p-4">
        <p class="muted">
          คะแนนจากกรรมการ
          <span v-if="mode !== 'self'" :class="data.submitted ? 'badge-green' : 'badge-primary'">{{ data.submitted ? 'ยืนยันผลแล้ว' : 'บันทึกร่าง' }}</span>
        </p>
        <p class="big-number">{{ totalPercent(rows, 'com') }}%</p>
      </div>
    </section>

    <TableCard :rows="rows" :columns="columns" empty-text="ยังไม่มีตัวชี้วัดในหัวข้อนี้">
      <template #name="{ row }">
        <div class="min-w-56 whitespace-normal">
          <p class="font-medium text-gray-900">{{ row.name }}</p>
          <p class="muted">{{ row.description }}</p>
          <ul v-if="row.details.length" class="mt-1 list-disc pl-4 text-xs text-gray-600">
            <li v-for="d in row.details" :key="d.id">{{ d.detail }}</li>
          </ul>
        </div>
      </template>

      <template #steps="{ row }">
        <div class="mx-auto flex w-max items-start">
          <template v-for="(step, i) in steps(row)" :key="step.short">
            <div v-if="i" class="mt-2.5 h-0.5 w-5" :class="step.done && steps(row)[i - 1].done ? 'bg-green-600' : 'bg-gray-200'" />
            <UTooltip :text="step.label + ': ' + (step.done ? 'ทำแล้ว' : 'ยังไม่ทำ')">
              <div class="flex w-14 flex-col items-center gap-1">
                <span class="flex size-5 items-center justify-center rounded-full" :class="step.done ? 'bg-green-600 text-white' : 'border-2 border-gray-300 bg-white'">
                  <UIcon v-if="step.done" name="i-lucide-check" class="size-3" />
                </span>
                <span class="text-[11px] leading-none" :class="step.done ? 'text-green-700' : 'text-gray-400'">{{ step.short }}</span>
              </div>
            </UTooltip>
          </template>
        </div>
      </template>

      <template v-for="col in ['self', 'com']" :key="col" #[col]="{ row }">
        <div class="w-max max-w-52 whitespace-normal">
          <div v-if="canScore(col)" class="flex gap-1.5">
            <button v-for="opt in options(row)" :key="opt" type="button" class="score-btn"
              :class="{ active: scoreOf(row, col) === opt }" @click="giveScore(row, opt)">
              {{ opt }}
            </button>
          </div>
          <p v-else>{{ scoreOf(row, col) || 'ยังไม่ประเมิน' }}</p>
          <p class="mt-1 text-[11px] leading-tight text-gray-500">{{ levelText(row, col) }}</p>
        </div>
      </template>

      <template #evidence="{ row }">
        <a v-if="row.evidence" :href="fileLink(row.evidence)" target="_blank" class="text-primary underline">
          {{ row.evidence.file_url ? 'เปิดลิงก์' : 'เปิดไฟล์' }}
        </a>
        <span v-else class="muted">ไม่มีหลักฐาน</span>
      </template>

      <template #action="{ row }">
        <UButton label="หลักฐาน / รายละเอียด" icon="i-lucide-paperclip" color="neutral" variant="outline" size="xs" class="print:hidden" :disabled="readonly" @click="openEdit(row)" />
      </template>
    </TableCard>

    <section v-if="mode !== 'self'" class="card space-y-4 p-4">
      <h2 class="subtitle">ความคิดเห็นสรุปและลงนาม</h2>
      <UFormField label="ความคิดเห็นสรุปโดยภาพรวม">
        <UTextarea v-model="review.comment" :rows="3" maxlength="255" :disabled="mode === 'view' || readonly" />
      </UFormField>
      <UFormField label="ลงนาม (อัปโหลดไฟล์ภาพ)">
        <input v-if="mode === 'com' && !readonly" ref="signatureInput" type="file" accept="image/*" class="print:hidden" @change="selectSignature" />
        <img v-if="review.sign_file?.startsWith('/uploads/')" :src="review.sign_file" alt="ลายเซ็น" class="mt-2 max-h-24 max-w-xs object-contain" />
        <p v-else-if="review.sign_file" class="signature mt-2">{{ review.sign_file }}</p>
        <p v-else class="muted mt-2">ยังไม่ได้ลงนาม</p>
      </UFormField>
      <div v-if="mode === 'com' && !readonly" class="flex flex-wrap items-center gap-2 print:hidden">
        <UButton label="บันทึกร่าง" color="neutral" variant="outline" @click="saveReview" />
        <UButton label="ยืนยันและส่งผลการประเมิน" icon="i-lucide-send" @click="submit" />
        <span v-if="comDone < rows.length" class="text-xs text-amber-600">ยังไม่ได้ให้คะแนนอีก {{ rows.length - comDone }} ข้อ</span>
      </div>
      <UAlert v-if="locked" color="success" variant="soft" description="ยืนยันส่งผลการประเมินแล้ว ไม่สามารถแก้ไขได้" />
    </section>

    <section v-if="mode === 'self'" class="card space-y-3 p-4">
      <h2 class="subtitle">ความคิดเห็นจากกรรมการ</h2>
      <p v-if="!data.reviews.length" class="muted">ยังไม่มีกรรมการยืนยันผลการประเมิน</p>
      <div v-for="r in data.reviews" :key="r.assign_id" class="rounded-lg border border-gray-100 p-3">
        <p class="text-sm font-medium">{{ r.fname }} {{ r.lname }} <span class="muted">· {{ r.position }}</span></p>
        <p class="mt-1 text-sm text-gray-700">{{ r.comment }}</p>
        <img v-if="r.sign_file?.startsWith('/uploads/')" :src="r.sign_file" alt="ลายเซ็น" class="mt-2 max-h-24 max-w-xs object-contain" />
        <p v-else-if="r.sign_file" class="signature mt-2">{{ r.sign_file }}</p>
      </div>
    </section>

    <UModal :open="!!editing" :title="editing ? editing.name : ''" :description="editing ? editing.description : ''" @update:open="editing = null">
      <template #body>
        <div v-if="editing" class="space-y-5">
          <section class="space-y-2">
            <h3 class="subtitle">1. หลักฐาน</h3>
            <template v-if="editing.type_file === 'url'">
              <p class="muted">วางลิงก์ที่กรรมการเปิดดูได้ เช่น Google Drive</p>
              <div class="flex gap-2">
                <UInput v-model="fileUrl" icon="i-lucide-link" placeholder="https://" class="flex-1" />
                <UButton label="บันทึกลิงก์" color="neutral" variant="outline" :disabled="!fileUrl" @click="saveUrl" />
              </div>
              <div v-if="editing.evidence" class="flex gap-3 text-xs">
                <a :href="fileLink(editing.evidence)" target="_blank" class="text-primary underline">เปิดลิงก์ที่บันทึกไว้</a>
                <button type="button" class="text-red-600 hover:underline" @click="removeEvidence">ลบลิงก์</button>
              </div>
            </template>
            <template v-else>
              <p class="muted">ไฟล์ PDF หรือรูปภาพ 1 ไฟล์ เลือกแล้วอัปโหลดทันที</p>
              <input ref="fileInput" type="file" accept=".pdf,image/*" class="hidden" @change="uploadFile">
              <div v-if="editing.evidence" class="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
                <UIcon name="i-lucide-file-check" class="size-6 shrink-0 text-green-600" />
                <p class="min-w-0 flex-1 truncate text-sm">{{ editing.evidence.file_path }}</p>
                <UButton label="เปิด" icon="i-lucide-eye" color="neutral" variant="ghost" size="xs" :to="fileLink(editing.evidence)" target="_blank" />
                <UButton label="เปลี่ยน" icon="i-lucide-repeat" color="neutral" variant="outline" size="xs" @click="fileInput.click()" />
                <UButton icon="i-lucide-trash-2" color="error" variant="ghost" size="xs" @click="removeEvidence" />
              </div>
              <button v-else type="button" class="flex w-full flex-col items-center gap-1 rounded-lg border-2 border-dashed border-gray-200 p-5 text-sm text-gray-500 hover:border-gray-400 hover:bg-gray-50" @click="fileInput.click()">
                <UIcon name="i-lucide-upload" class="size-6" />
                <span>คลิกเพื่อเลือกไฟล์</span>
              </button>
            </template>
          </section>

          <section class="space-y-2">
            <h3 class="subtitle">2. รายละเอียดประกอบ</h3>
            <p class="muted">พิมพ์แล้วกด Enter หรือปุ่ม "เพิ่ม" จะบันทึกทันที</p>
            <ol v-if="editing.details.length" class="divide-y divide-gray-100 rounded-lg border border-gray-200">
              <li v-for="(d, i) in editing.details" :key="d.id" class="flex items-start gap-2 px-3 py-2 text-sm">
                <span class="w-5 shrink-0 text-gray-400">{{ i + 1 }}.</span>
                <span class="flex-1 break-words">{{ d.detail }}</span>
                <UButton icon="i-lucide-trash-2" color="error" variant="ghost" size="xs" @click="removeDetail(d)" />
              </li>
            </ol>
            <form class="flex gap-2" @submit.prevent="addDetail">
              <UInput v-model="newDetail" placeholder="พิมพ์รายละเอียด…" class="flex-1" />
              <UButton type="submit" label="เพิ่ม" icon="i-lucide-plus" color="neutral" variant="outline" :disabled="!newDetail.trim()" />
            </form>
          </section>
        </div>
      </template>
      <template #footer>
        <UButton label="เสร็จสิ้น" class="ml-auto" @click="editing = null" />
      </template>
    </UModal>
  </div>
</template>
