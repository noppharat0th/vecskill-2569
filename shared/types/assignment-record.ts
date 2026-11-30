import type { Assignment } from './assignment'

export interface AssignmentRecord extends Assignment {
  evaluation_title: string
  evaluator_fname: string
  evaluator_lname: string
  evaluator_username: string
  evaluatee_fname: string
  evaluatee_lname: string
  evaluatee_username: string
  self_status: 'in_progress' | 'completed' | null
  com_status: 'in_progress' | 'completed' | null
}