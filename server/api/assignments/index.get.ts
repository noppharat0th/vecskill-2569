import { reqAuth } from '~~/server/utils/auth'
import { db } from '~~/server/utils/db'
import { sendRes } from '~~/server/utils/functions'
import { summarize } from '~~/server/utils/assignment' 
import { Total } from '~~/server/types/db'
 
// รายการมอบหมาย + สถานะ/ความคืบหน้า/คะแนน (กรองตาม role ผู้ใช้ และ ?eval_id ?evaluator_id ?evaluatee_id)
export default defineEventHandler(async (e) => {
    const user = reqAuth(e)
    const { eval_id, evaluator_id, evaluatee_id } = getQuery(e)
 
    // 1) รายการมอบหมาย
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
        )
 
    // 2) ผลประเมินของทุก assignment ในครั้งเดียว
    const assessments = await db('assessments as s')
        .join('indicators as i', 'i.id', 's.indic_id')
        .whereIn('s.assign_id', rows.map((r: any) => r.id))
        .select('s.assign_id', 's.role', 's.status', 's.score', 's.bool_score', 'i.type', 'i.weight')
 
    // 3) จำนวนตัวชี้วัดและน้ำหนักรวมของแต่ละแบบประเมิน
    const totals = await db('indicators')
        .whereIn('eval_id', rows.map((r: any) => r.eval_id))
        .groupBy('eval_id')
        .select('eval_id')
        .count('* as count')
        .sum('weight as weight')
 
    const data = rows.map((r: any) => {
        const t: any = totals.find((t: any) => t.eval_id === r.eval_id)
        const total: Total = { count: Number(t?.count ?? 0), weight: Number(t?.weight ?? 0) }
 
        const items = assessments.filter((s: any) => s.assign_id === r.id)
        const self = summarize(items, 'self', total)
        const com = summarize(items, 'committee', total)
 
        return {
            ...r,
            indicator_count: total.count,
            total_weight: total.weight,
            self_count: self.count,
            com_count: com.count,
            com_done: com.done,
            self_points: self.points,
            committee_points: com.points,
            self_progress: self.progress,   // ร้อยละตัวชี้วัดที่ผู้รับการประเมินบันทึกแล้ว (5.1.12)
            com_progress: com.progress,
            self_percent: self.percent,     // คะแนนรวม (ร้อยละ)
            com_percent: com.percent,
            // สถานะ: null = ยังไม่เริ่ม, in_progress = กำลังทำ/บันทึกร่าง, completed = ครบ/ยืนยันส่งผลแล้ว (5.1.11)
            self_status: !self.count ? null : self.count < total.count ? 'in_progress' : 'completed',
            com_status: com.done ? 'completed' : (com.count || r.comment) ? 'in_progress' : null,
        }
    })
 
    return sendRes(data)
})
 