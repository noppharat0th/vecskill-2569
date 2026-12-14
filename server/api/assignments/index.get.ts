import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { sendRes } from '~~/server/utils/functions'

// คะแนนที่ได้ (ถ่วงน้ำหนัก) ของ role หนึ่งใน assignment: score 1-4 = score/4*weight, มี = weight
const points = (role: string) => db.raw(`(
    SELECT COALESCE(SUM(CASE WHEN i.type = 'score' THEN s.score / 4 * i.weight
                             WHEN s.bool_score = 'มี' THEN i.weight ELSE 0 END), 0)
    FROM assessments s JOIN indicators i ON i.id = s.indic_id
    WHERE s.assign_id = a.id AND s.role = '${role}') as ${role}_points`)

const count = (alias: string, where: string) =>
    db.raw(`(SELECT COUNT(*) FROM assessments s WHERE s.assign_id = a.id AND ${where}) as ${alias}`)

// รายการมอบหมาย + สถานะ/ความคืบหน้า/คะแนน (กรองตาม role ผู้ใช้ และ ?eval_id ?evaluator_id ?evaluatee_id)
export default defineEventHandler(async (e) => {
    const user = reqAuth(e)
    const { eval_id, evaluator_id, evaluatee_id } = getQuery(e)

    const rows = await db('assignments as a')
        .leftJoin('evaluations as ev', 'a.eval_id', 'ev.id')
        .leftJoin('users as er', 'a.evaluator_id', 'er.id')
        .leftJoin('users as ee', 'a.evaluatee_id', 'ee.id')
        .leftJoin('signatures as sg', 'sg.assign_id', 'a.id')
        .modify((q) => {
            if (eval_id) q.where('a.eval_id', Number(eval_id))
            if (user.role === 'evaluatee') q.where('a.evaluatee_id', user.id)
            if (user.role === 'evaluator') q.where('a.evaluator_id', user.id)
            if (user.role !== 'evaluatee' && evaluatee_id) q.where('a.evaluatee_id', Number(evaluatee_id))
            if (user.role === 'admin' && evaluator_id) q.where('a.evaluator_id', Number(evaluator_id))
        })
        .orderBy('a.id', 'desc')
        .select(
            'a.id', 'a.eval_id', 'ev.title as evaluation_title', 'ev.start_date', 'ev.end_date',
            'a.evaluator_id', 'er.fname as evaluator_fname', 'er.lname as evaluator_lname', 'er.username as evaluator_username',
            'a.evaluatee_id', 'ee.fname as evaluatee_fname', 'ee.lname as evaluatee_lname', 'ee.username as evaluatee_username',
            'a.position', 'a.created_at', 'sg.comment',
            db.raw('(SELECT COUNT(*) FROM indicators i WHERE i.eval_id = a.eval_id) as indicator_count'),
            db.raw('(SELECT COALESCE(SUM(i.weight), 0) FROM indicators i WHERE i.eval_id = a.eval_id) as total_weight'),
            count('self_count', "s.role = 'self'"),
            count('com_count', "s.role = 'committee'"),
            count('com_done', "s.role = 'committee' AND s.status = 'completed'"),
            points('self'),
            points('committee'),
        )

    const percent = (part: number, total: number) => total ? Math.round(Number(part) / Number(total) * 100) : 0

    const data = rows.map((r: any) => ({
        ...r,
        self_progress: percent(r.self_count, r.indicator_count),        // ร้อยละตัวชี้วัดที่ผู้รับการประเมินบันทึกแล้ว (5.1.12)
        com_progress: percent(r.com_count, r.indicator_count),
        self_percent: percent(r.self_points, r.total_weight),            // คะแนนรวม (ร้อยละ)
        com_percent: percent(r.committee_points, r.total_weight),
        // สถานะ: null = ยังไม่เริ่ม, in_progress = กำลังทำ/บันทึกร่าง, completed = ครบ/ยืนยันส่งผลแล้ว (5.1.11)
        self_status: !Number(r.self_count) ? null : Number(r.self_count) < Number(r.indicator_count) ? 'in_progress' : 'completed',
        com_status: Number(r.com_done) ? 'completed' : (Number(r.com_count) || r.comment) ? 'in_progress' : null,
    }))

    return sendRes(data)
})
