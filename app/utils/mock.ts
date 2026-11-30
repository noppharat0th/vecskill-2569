export const MOCK_ASSESSMENT = true

const assignments = [
  { id: 1, eval_id: 2, evaluation_title: 'Annual skills assessment 2026', evaluator_fname: 'Somchai', evaluator_lname: 'Jaidee', position: 'Chair', com_status: 'completed', comment: 'Strong lesson planning. Please attach more evidence for student outcomes.' },
  { id: 2, eval_id: 2, evaluation_title: 'Annual skills assessment 2026', evaluator_fname: 'Suda', evaluator_lname: 'Ruksa', position: 'Member', com_status: 'in_progress', comment: '' },
  { id: 3, eval_id: 3, evaluation_title: 'Mid-year review 2026', evaluator_fname: 'Somchai', evaluator_lname: 'Jaidee', position: 'Chair', com_status: null, comment: '' },
]

const indicators: Record<string, any[]> = {
  2: [
    { id: 1, name: 'Attendance', description: 'Arrives to class on time', weight: 10, type: 'boolean', type_file: 'file', score: 'Yes', evidence: 'attendance-2026.pdf', details: ['Signed in every working day'] },
    { id: 2, name: 'Lesson planning', description: 'Complete and up-to-date lesson plans', weight: 25, type: 'score', type_file: 'url', score: 3, evidence: 'https://drive.google.com/lesson-plans', details: [] },
    { id: 3, name: 'Teaching materials', description: 'Creates materials for each unit', weight: 20, type: 'score', type_file: 'file', score: 4, evidence: 'materials.pdf', details: ['12 slide decks', '4 worksheets'] },
    { id: 4, name: 'Student outcomes', description: 'Students meet learning targets', weight: 30, type: 'score', type_file: 'file' },
    { id: 5, name: 'Professional development', description: 'Attends training at least twice a year', weight: 15, type: 'boolean', type_file: 'url' },
  ],
  3: [
    { id: 6, name: 'Classroom management', description: 'Keeps a positive learning environment', weight: 50, type: 'score', type_file: 'file' },
    { id: 7, name: 'Report submission', description: 'Submits reports on time', weight: 50, type: 'boolean', type_file: 'url' },
  ],
}

const levels = [
  'Far below expected performance',
  'Below expected performance',
  'Meets expected performance',
  'Above expected performance',
].map((description, i) => ({ level: i + 1, description }))

export const mockAssessment = {
  assignments: async () => structuredClone(assignments),
  indicators: async (evalId: string) => structuredClone(indicators[evalId] ?? []),
  levels: async () => structuredClone(levels),
}
