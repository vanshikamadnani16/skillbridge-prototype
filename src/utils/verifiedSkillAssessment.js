import { VERIFIED_SKILL_ASSESSMENT_BANK } from '../data/verifiedSkillAssessmentBank.js'

export const ASSESSMENT_PROFICIENCY_THRESHOLDS = [
  { label: 'Needs Improvement', max: 39 },
  { label: 'Beginner', max: 59 },
  { label: 'Intermediate', max: 79 },
  { label: 'Advanced', max: 100 },
]

const aliasMap = {
  'git and github': 'Git & GitHub',
  'git & github': 'Git & GitHub',
  'git github': 'Git & GitHub',
  'gitandgithub': 'Git & GitHub',
  'c++ programming': 'C++',
  'c++ program': 'C++',
  'cpp': 'C++',
  'cplusplus': 'C++',
  'js': 'JavaScript',
  'javascript': 'JavaScript',
  'data structures & algorithms': 'Data Structures',
  'data structures and algorithms': 'Data Structures',
  'dsa': 'Data Structures',
  'arrays strings': 'Arrays & Strings',
  'arrays and strings': 'Arrays & Strings',
  'time space complexity': 'Time & Space Complexity',
  'time and space complexity': 'Time & Space Complexity',
  'aws cloud computing': 'Cloud Computing (AWS)',
  'cloud computing aws': 'Cloud Computing (AWS)',
  'cloud computing': 'Cloud Computing (AWS)',
  'tailwind css': 'Tailwind CSS',
  'tailwind': 'Tailwind CSS',
  'tailwindcss': 'Tailwind CSS',
  'next js': 'Next.js',
  'nextjs': 'Next.js',
  'node js': 'Node.js',
  'nodejs': 'Node.js',
  'mongo db': 'MongoDB',
  'mongodb': 'MongoDB',
}

export function normalizeSkillName(skillName = '') {
  const raw = String(skillName || '').trim().replace(/\s+/g, ' ')
  const lower = raw.toLowerCase()
  const matched = aliasMap[lower]
  return matched || raw
}

function getBankEntry(skillName) {
  const normalized = normalizeSkillName(skillName)
  const bankEntries = Object.values(VERIFIED_SKILL_ASSESSMENT_BANK)

  const exact = bankEntries.find((entry) => normalizeSkillName(entry.skillName) === normalized)
  if (exact) return exact

  const normalizedLookup = normalized.toLowerCase()
  const aliasMatch = Object.entries(VERIFIED_SKILL_ASSESSMENT_BANK).find(([, entry]) => {
    return normalizeSkillName(entry.skillName).toLowerCase() === normalizedLookup
  })
  if (aliasMatch) return aliasMatch[1]

  return null
}

function isValidQuestion(question) {
  if (!question || typeof question !== 'object') return false
  if (!question.id || !question.topic || !question.question || !question.difficulty) return false
  if (!Array.isArray(question.options) || question.options.length !== 4) return false
  if (question.options.some((opt) => !String(opt || '').trim())) return false
  if (!question.answer && !question.correctAnswer) return false

  const correctAnswer = question.correctAnswer || question.answer

  if (!question.options.includes(correctAnswer)) return false
  if (!['Beginner', 'Intermediate', 'Advanced'].includes(question.difficulty)) return false

  return true
}

export function getAssessmentQuestions(skillName) {
  const entry = getBankEntry(skillName)
  if (!entry || !Array.isArray(entry.questions)) return []

  const validQuestions = entry.questions
    .filter((question) => isValidQuestion(question))
    .map((question) => ({
      ...question,
      id: String(question.id),
      skill: String(question.skill || entry.skillName || skillName),
      topic: String(question.topic),
      difficulty: String(question.difficulty),
      question: String(question.question),
      options: Array.isArray(question.options) ? question.options.map((option) => String(option)) : [],
      correctAnswer: String(question.correctAnswer || question.answer || ''),
    }))

  return validQuestions
}

export function scoreAssessment(questions = [], answers = {}) {
  const total = questions.length
  if (!total) {
    return { total: 0, score: 0, percentage: 0 }
  }

  const scored = questions.reduce((count, question) => {
    const expected = question.correctAnswer || question.answer
    return count + (answers[question.id] === expected ? 1 : 0)
  }, 0)

  return {
    total,
    score: scored,
    percentage: Math.round((scored / Math.max(total, 1)) * 100),
  }
}

export function classifyProficiency(percentage = 0) {
  if (percentage >= 90) return 'Advanced'
  if (percentage >= 60) return 'Intermediate'
  if (percentage >= 40) return 'Beginner'
  return 'Needs Improvement'
}

export function skillGapRecommendation(skillName, questions, answers = {}) {
  const incorrect = questions.filter((q) => answers[q.id] && answers[q.id] !== (q.correctAnswer || q.answer))
  const byTopic = incorrect.reduce((acc, q) => {
    acc[q.topic] = acc[q.topic] || []
    acc[q.topic].push(q)
    return acc
  }, {})

  const weakTopics = Object.entries(byTopic)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([topic]) => topic)

  const topicMap = {
    'Python Basics': 'Python fundamentals',
    'OOP': 'Object-Oriented Programming',
    'Exception Handling': 'Exception Handling',
    'File Handling': 'File Handling',
    'Data Structures': 'Data Structures',
    'Functions': 'Functions and reusable logic',
    'SQL Basics': 'SQL fundamentals',
    'Joins': 'SQL joins',
    'Aggregation': 'SQL aggregation',
  }

  const gaps = weakTopics.length ? weakTopics.map((topic) => topicMap[topic] || topic) : []
  const recommendations = []

  if (weakTopics.includes('OOP')) recommendations.push('Classes and Objects')
  if (weakTopics.includes('OOP')) recommendations.push('Inheritance and Polymorphism')
  if (weakTopics.includes('Exception Handling')) recommendations.push('Exception Handling')
  if (weakTopics.includes('File Handling')) recommendations.push('File Handling')
  if (weakTopics.includes('Data Structures')) recommendations.push('Data Structures and Algorithms')

  if (weakTopics.length === 0) {
    recommendations.push('Continue practicing mixed-topic recall and coding fluency')
  }

  return {
    gaps,
    recommendations,
    weakTopics,
    topicSummary: weakTopics.map((topic) => {
      return { topic, count: byTopic[topic].length }
    }),
    explanation:
      `Your assessment indicates that you have a good understanding of ${skillName} fundamentals but need improvement in ${gaps.join(' and ')}.`,
  }
}

export function buildSkillResult(skillName, score, percentage, proficiency) {
  return {
    skillName,
    status: 'verified',
    score,
    percentage,
    proficiency,
    assessmentCompleted: true,
    verified: true,
    skillGaps: [],
    recommendations: [],
  }
}
