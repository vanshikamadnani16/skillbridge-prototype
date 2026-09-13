import { normalizeSkillName } from './verifiedSkillAssessment.js'
import { loadStudentProfile } from './studentProfileStorage.js'

export function calculateVerifiedSkillMatch(requiredSkills = [], studentProfile = null) {
  const profile = studentProfile || loadStudentProfile()
  const studentSkills = Array.isArray(profile?.skills) ? profile.skills : []

  const normalizedStudent = new Map(
    studentSkills.map((skill) => {
      const entry = skill && typeof skill === 'object'
        ? {
            name: String(skill.name || skill.skill || '').trim(),
            verified: Boolean(skill.verified || skill.status === 'verified'),
            score: Number(skill.score ?? skill.percentage ?? skill.assessmentScore ?? 0),
          }
        : {
            name: String(skill || '').trim(),
            verified: false,
            score: 0,
          }

      if (!entry.name) return null

      return [normalizeSkillName(entry.name).toLowerCase(), entry]
    }).filter(Boolean),
  )

  const requirements = Array.isArray(requiredSkills) ? requiredSkills : []
  if (!requirements.length) {
    return {
      percent: null,
      matched: [],
      partial: [],
      missing: [],
      label: 'N/A',
    }
  }

  const missing = []
  const partial = []
  const matched = []
  const contributions = []

  requirements.forEach((req) => {
    const reqKey = normalizeSkillName(req).toLowerCase()
    const skill = normalizedStudent.get(reqKey)

    if (!skill) {
      missing.push(req)
      contributions.push(0)
      return
    }

    if (skill.verified) {
      matched.push(skill.name)
      contributions.push(Number(skill.score || 0))
    } else {
      partial.push(req)
      contributions.push(Math.round(Number(skill.score || 0) * 0.4))
    }
  })

  const total = Math.max(requirements.length, 1)
  const percent = Math.round(
    Math.min(100, Math.max(0, contributions.reduce((sum, item) => sum + item, 0) / total)),
  )

  return {
    percent,
    matched,
    partial,
    missing,
    label: percent >= 85 ? 'Strong Match' : percent >= 50 ? 'Partial Match' : 'Low Match',
  }
}
