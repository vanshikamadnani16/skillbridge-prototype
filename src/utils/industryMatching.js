export function calculateMatchPercentage(requiredSkills = [], studentSkills = []) {
  const required = Array.isArray(requiredSkills) ? requiredSkills : []
  const skills = Array.isArray(studentSkills) ? studentSkills : []

  const normalizedRequired = required.map((skill) => String(skill).trim().toLowerCase())
  const normalizedStudent = new Set(skills.map((skill) => String(skill).trim().toLowerCase()))

  if (!normalizedRequired.length) return 0

  const possessed = normalizedRequired.filter((skill) => normalizedStudent.has(skill)).length
  return Math.round((possessed / normalizedRequired.length) * 100)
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
