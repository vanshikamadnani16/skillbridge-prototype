import { loadStudentProfile, saveStudentProfile } from './studentProfileStorage.js'
import { classifyProficiency, scoreAssessment, skillGapRecommendation } from './verifiedSkillAssessment.js'

export function runVerifiedAssessment(skillName, answers = {}, assessmentQuestions = []) {
  const profile = loadStudentProfile()
  const skill = (profile.skills || []).find((item) => item.name.trim().toLowerCase() === String(skillName).trim().toLowerCase())

  if (!skill) {
    return { profile, skill: null, result: null }
  }

  const result = scoreAssessment(assessmentQuestions, answers)
  const proficiency = classifyProficiency(result.percentage)
  const gap = skillGapRecommendation(skillName, assessmentQuestions, answers)

  const updatedSkill = {
    ...skill,
    status: 'verified',
    verified: true,
    assessmentCompleted: true,
    score: result.score,
    percentage: result.percentage,
    proficiency,
    skillGaps: gap.gaps,
    recommendations: gap.recommendations,
  }

  const updatedSkills = (profile.skills || []).map((item) => {
    if (item.name.trim().toLowerCase() === String(skillName).trim().toLowerCase()) {
      return updatedSkill
    }
    return item
  })

  const updatedProfile = { ...profile, skills: updatedSkills }
  saveStudentProfile(updatedProfile)

  return {
    profile: updatedProfile,
    skill: updatedSkill,
    result: {
      skillName,
      score: `${result.score}/${result.total}`,
      percentage: result.percentage,
      proficiency,
      status: 'Verified',
      skillGaps: gap.gaps,
      recommendations: gap.recommendations,
      explanation: gap.explanation,
    },
  }
}
