# API Routes (Nested Resource) — vecskill-2569

ทุก response ใช้รูปแบบเดิม `{ status, data }` และ Business Logic เดิมไม่เปลี่ยน (ย้ายไฟล์ + เปลี่ยนชื่อ param เท่านั้น)

## โครงสร้างไฟล์

```
server/api/
├── auth/                          (คงเดิม: เป็น action ไม่ใช่ resource)
│   ├── login.post.ts
│   ├── logout.post.ts
│   ├── me.get.ts
│   ├── reset-password.put.ts
│   └── set-password.put.ts
├── users/
│   ├── index.get.ts
│   ├── index.post.ts
│   └── [user_id]/
│       ├── index.put.ts
│       └── index.delete.ts
├── evaluations/
│   ├── index.get.ts
│   ├── index.post.ts
│   └── [eval_id]/
│       ├── index.get.ts
│       ├── index.put.ts
│       ├── index.delete.ts
│       └── indicators.get.ts
├── indicators/
│   ├── index.post.ts
│   └── [indic_id]/
│       ├── index.put.ts
│       ├── index.delete.ts
│       ├── levels/index.get.ts
│       └── evidence/
│           ├── index.get.ts
│           ├── index.post.ts
│           └── index.delete.ts
└── assignments/
    ├── index.get.ts
    ├── index.post.ts
    └── [assign_id]/
        ├── index.put.ts
        ├── index.delete.ts
        ├── assessments.get.ts
        ├── assessments.post.ts
        ├── review.put.ts
        ├── submit.post.ts
        └── details/
            ├── index.post.ts
            └── [detail_id].delete.ts
```

ฟังก์ชันที่ใช้ร่วมกัน: `server/utils/assignment.ts` (`loadAssignment`, `siblingIds`, `isSubmitted`, `ensureOpen`)

## Mapping เดิม → ใหม่

| Method | เดิม | ใหม่ | หน้าที่ |
|---|---|---|---|
| GET | /api/users/get-users | /api/users | รายชื่อผู้ใช้ทั้งหมด |
| POST | /api/users/create-user | /api/users | เพิ่มผู้ใช้ (รหัสเริ่มต้น 1234) |
| PUT | /api/users/update-user/:id | /api/users/:user_id | แก้ไขผู้ใช้ |
| DELETE | /api/users/delete-user/:id | /api/users/:user_id | ลบผู้ใช้ (ลบตัวเองไม่ได้) |
| GET | /api/evaluations/get-evaluation | /api/evaluations | รายการหัวข้อการประเมิน |
| POST | /api/evaluations/create-evaluation | /api/evaluations | เพิ่มหัวข้อการประเมิน |
| GET | /api/evaluations/:id | /api/evaluations/:eval_id | ดูหัวข้อการประเมิน |
| PUT | /api/evaluations/edit-evaluation/:id | /api/evaluations/:eval_id | แก้ไขหัวข้อการประเมิน |
| DELETE | /api/evaluations/delete-evaluation/:id | /api/evaluations/:eval_id | ลบหัวข้อการประเมิน |
| GET | /api/indicators/:id (id = eval_id!) | /api/evaluations/:eval_id/indicators | ตัวชี้วัดของหัวข้อการประเมิน |
| POST | /api/indicators/create-indicators | /api/indicators | เพิ่มตัวชี้วัด (+levels) — eval_id ใน body |
| PUT | /api/indicators/edit-indicator/:id | /api/indicators/:indic_id | แก้ไขตัวชี้วัด |
| DELETE | /api/indicators/delete-indicator/:id | /api/indicators/:indic_id | ลบตัวชี้วัด |
| GET | /api/indicators/levels/:id | /api/indicators/:indic_id/levels | ระดับคะแนน 1–4 ของตัวชี้วัด |
| GET | — (ใหม่ ตามโครงที่ขอ) | /api/indicators/:indic_id/evidence | หลักฐานของตัวเอง (กรรมการ/แอดมินใช้ ?user_id=) |
| POST | — (ใหม่ ตามโครงที่ขอ) | /api/indicators/:indic_id/evidence | แนบหลักฐาน: url → JSON `{file_url}`, file → multipart `file` (เก็บที่ public/uploads) |
| DELETE | — (ใหม่ ตามโครงที่ขอ) | /api/indicators/:indic_id/evidence | ลบหลักฐานของตัวเอง |
| GET | /api/assignments/get-assignments | /api/assignments | รายการมอบหมาย (กรองตาม role, ?eval_id ?evaluator_id ?evaluatee_id) + ความคืบหน้า/คะแนน/สถานะ (ดูด้านล่าง) |
| POST | /api/assignments/create-assignment | /api/assignments | มอบหมายกรรมการ |
| PUT | /api/assignments/edit-assignment/:id | /api/assignments/:assign_id | แก้ไขการมอบหมาย |
| DELETE | /api/assignments/delete-assignment/:id | /api/assignments/:assign_id | ลบการมอบหมาย |
| GET | /api/assessments/eval-detail/:assign_id (ไฟล์ว่าง) + get-eval-detail (ไฟล์ว่าง ซ้ำ) | /api/assignments/:assign_id/assessments | รายละเอียดการประเมิน: ตัวชี้วัด + levels + คะแนน self/committee + หลักฐาน + รายละเอียดประกอบ + ความเห็น/ลายเซ็น |
| POST | /api/assessments/give-score/:assign_id | /api/assignments/:assign_id/assessments | ให้คะแนน (self หรือ committee ตามผู้ login) |
| POST | — (ใหม่ 5.2.3) | /api/assignments/:assign_id/details | ผู้รับการประเมินเพิ่มรายละเอียดประกอบตัวชี้วัด `{indic_id, detail}` (หลายรายการได้) |
| DELETE | — (ใหม่ 5.2.3) | /api/assignments/:assign_id/details/:detail_id | ลบรายละเอียดประกอบของตัวเอง |
| PUT | — (ใหม่ 5.3.5, 5.3.7, 5.3.8) | /api/assignments/:assign_id/review | กรรมการบันทึกร่าง `{comment, sign_file}` — `sign_file` คือชื่อผู้ลงนามแบบข้อความ (≤ 100 ตัวอักษร) ใช้คอลัมน์เดิมในตาราง `signatures` ไม่ต้องแก้ DB |
| POST | — (ใหม่ 5.3.10) | /api/assignments/:assign_id/submit | กรรมการยืนยันส่งผล: ต้องให้คะแนนครบทุกตัวชี้วัด + มีความเห็น + ลงนาม → committee status = completed (แก้ไม่ได้อีก) |
| * | /api/auth/* | คงเดิม | login / logout / me / reset-password / set-password |

## กติกาการประเมิน (ฝั่ง server)
- **ช่วงเวลาเปิด/ปิด (5.1.2):** ให้คะแนน, เพิ่ม/ลบรายละเอียด, บันทึกความเห็น, ยืนยันส่ง ทำได้เฉพาะระหว่าง `start_date` – `end_date` ของหัวข้อ (403 ถ้าอยู่นอกช่วง)
- **ประเมินตนเองชุดเดียว:** ผู้รับการประเมินที่มีกรรมการหลายคนในหัวข้อเดียว คะแนน self จะถูกบันทึกให้ทุก assignment ของหัวข้อนั้น และรายละเอียดประกอบแสดงร่วมกัน
- **ร่าง / ยืนยัน (5.1.11, 5.3.8):** คะแนนกรรมการเป็น `in_progress` (ร่าง) จนกว่าจะเรียก `/submit` → `completed` หลังจากนั้นแก้คะแนน/ความเห็น/ลายเซ็นไม่ได้
- **ความเห็นกรรมการ (5.2.9):** ผู้รับการประเมินเห็นความเห็นและลายเซ็นเฉพาะของกรรมการที่ยืนยันส่งแล้ว

## ฟิลด์เพิ่มใน GET /api/assignments
| ฟิลด์ | ความหมาย |
|---|---|
| indicator_count, self_count, com_count, com_done | จำนวนตัวชี้วัด / ที่ประเมินตนเองแล้ว / ที่กรรมการให้คะแนนแล้ว / ที่ยืนยันแล้ว |
| self_progress, com_progress | ร้อยละการบันทึกข้อมูลตามตัวชี้วัด (5.1.12) |
| self_percent, com_percent | คะแนนรวมแบบถ่วงน้ำหนัก (ร้อยละ): score = score/4×weight, มี = weight |
| self_status | null = ยังไม่เริ่ม, in_progress = ยังไม่ครบ, completed = ครบทุกตัวชี้วัด |
| com_status | null = ยังไม่ได้ประเมิน, in_progress = บันทึกร่าง, completed = ยืนยันผลแล้ว (5.1.11) |
| comment, start_date, end_date | ความเห็นสรุปของกรรมการ, ช่วงเวลาของหัวข้อ |

## ตรวจ Dynamic Route Conflict
- แต่ละ resource มี dynamic segment ชื่อเดียวในระดับเดียว: `[user_id]`, `[eval_id]`, `[indic_id]`, `[assign_id]` → ไม่มีโฟลเดอร์/ไฟล์ dynamic ชื่อต่างกันซ้อนในระดับเดียวกัน
- เดิม `indicators/[id].get.ts` ใช้ id เป็น **eval_id** ทั้งที่อยู่ใต้ indicators → ชนกับความหมายของ indic_id แก้โดยย้ายไป `evaluations/[eval_id]/indicators.get.ts`
- ชื่อ static (`levels`, `evidence`, `assessments`, `indicators`, `details`, `review`, `submit`) อยู่ใต้ `[id]` เสมอ ไม่ชนกับ id ตัวเลข
- `details/[detail_id]` เป็น dynamic ตัวเดียวในโฟลเดอร์ details
- `server/middleware/password-reset.global.ts` อ้างเฉพาะ /api/auth/* ซึ่งไม่เปลี่ยน

## ข้อเสนอแนะ / ปัญหาที่พบ
1. **Unique key ของ `assessments` ผิด**: เดิม `(indic_id, assign_id)` ทำให้คะแนนกรรมการทับคะแนน self (role ยังเป็น self) — แก้เป็น `(indic_id, assign_id, role)` ให้ตรงกับ `onConflict(['indic_id','assign_id','role'])` ในโค้ด
2. **Unique key ของ `evidence` ผิด**: เดิม unique `user_id` และ unique `indic_id` แยกกัน → ผู้ใช้ 1 คนแนบหลักฐานได้แค่ 1 ข้อทั้งระบบ — แก้เป็น `(indic_id, user_id)`
3. reset-password อยู่ใน /auth แต่เป็นงานของ admin ต่อ user → ถ้าต้องการ RESTful เต็มรูปแบบ ย้ายเป็น `PUT /api/users/:user_id/password` ได้ (ยังไม่ย้าย เพราะ body รับ id หรือ username)
4. (ทำแล้ว) ยืนยันส่งผล, ความคิดเห็น/ลายเซ็นกรรมการ (`signatures`), รายละเอียดประกอบ (`indic_details`) ตามโจทย์ 5.2.3, 5.3.5–5.3.10
5. `GET /api/users` คืน password ด้วย — ควร select เฉพาะคอลัมน์ที่จำเป็น
6. ไฟล์หลักฐานเก็บที่ `public/uploads` ใช้ได้ใน `nuxt dev`; ถ้า deploy ควรย้ายไปเก็บที่ storage และเสิร์ฟผ่าน route

## SQL สำหรับ DB ที่รันอยู่แล้ว (01-schema.sql แก้แล้วสำหรับ DB ใหม่)
```sql
ALTER TABLE assessments DROP INDEX upsert_unique,
  ADD UNIQUE KEY upsert_unique (indic_id, assign_id, role);
ALTER TABLE evidence DROP INDEX user_id, DROP INDEX indic_id,
  ADD UNIQUE KEY indic_user (indic_id, user_id), ADD KEY user_id (user_id);
```
