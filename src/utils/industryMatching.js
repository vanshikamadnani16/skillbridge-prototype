import { normalizeSkillName } from './verifiedSkillAssessment.js'

function extractSkillNameAndAttributes(skill) {
  if (typeof skill === 'string') {
    return {
      name: skill,
      verified: false,
      score: 0,
      percentage: 0,
    }
  }

  if (!skill || typeof skill !== 'object') {
    return null
  }

  const name = String(skill.name || skill.skill || skill.label || '').trim()
  if (!name) return null

  return {
    name,
    verified: Boolean(skill.verified || skill.status === 'verified'),
    score: Number(skill.score ?? skill.percentage ?? skill.assessmentScore ?? 0),
    percentage: Number(skill.percentage ?? skill.score ?? skill.assessmentScore ?? 0),
    proficiency: skill.proficiency,
  }
}

export function calculateMatchPercentage(requiredSkills = [], studentSkills = []) {
  const required = Array.isArray(requiredSkills) ? requiredSkills : []
  const skills = Array.isArray(studentSkills) ? studentSkills : []

  if (!required.length) return null

  const studentMap = new Map()
  skills.forEach((skill) => {
    const entry = extractSkillNameAndAttributes(skill)
    if (!entry) return

    const key = normalizeSkillName(entry.name)
    const canonicalKey = key.toLowerCase()
    studentMap.set(canonicalKey, {
      verified: entry.verified,
      score: Number(entry.score || entry.percentage || 0),
      name: key,
    })
  })

  const contributions = required.map((requiredSkill) => {
    const reqKey = normalizeSkillName(requiredSkill).toLowerCase()
    const studentSkill = studentMap.get(reqKey)

    if (!studentSkill) return 0

    const score = Math.round(Number(studentSkill.score || 0))
    if (studentSkill.verified) {
      return score
    }

    return Math.round(score * 0.4)
  })

  const total = contributions.reduce((sum, item) => sum + item, 0)
  const average = total / Math.max(required.length, 1)
  return Math.round(Math.min(Math.max(average, 0), 100))
}

export function calculateRoleMatchPercentage(requiredSkills = [], studentSkills = []) {
  return calculateMatchPercentage(requiredSkills, studentSkills)
}

export function skillDemandSummary(opportunities = []) {
  const demand = new Map()

  opportunities.forEach((opportunity) => {
    const requiredSkills = Array.isArray(opportunity.requiredSkills)
      ? opportunity.requiredSkills
      : []

    requiredSkills.forEach((skill) => {
      const key = String(skill).trim()
      demand.set(key, (demand.get(key) || 0) + 1)
    })
  })

  return Array.from(demand.entries())
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
}
