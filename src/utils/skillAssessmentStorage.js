import {
  PROFICIENCY_META,
  SKILL_CATEGORIES,
  defaultStudentAssessment,
} from '../data/skillAssessmentTaxonomy.js'
import { loadStudentProfile, saveStudentProfile } from './studentProfileStorage.js'

const ASSESSMENT_KEY_PREFIX = 'skillbridge-student-assessment-'

function normalizeAssessmentSkillName(name = '') {
  return String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim()
}

function normalizeCategoryId(category = '') {
  const lookup = normalizeAssessmentSkillName(category)
  if (!lookup) return 'programming'

  const directMatch = SKILL_CATEGORIES.find(
    (cat) => normalizeAssessmentSkillName(cat.id) === lookup || normalizeAssessmentSkillName(cat.name) === lookup,
  )
  if (directMatch) return directMatch.id

  const taxonomyMatch = SKILL_CATEGORIES.find((cat) =>
    cat.skills.some((skill) => normalizeAssessmentSkillName(skill.name) === lookup),
  )
  if (taxonomyMatch) return taxonomyMatch.id

  const aliasMap = {
    cpp: 'programming',
    'c plus plus': 'programming',
    'c plus-plus': 'programming',
    java: 'programming',
    python: 'programming',
    javascript: 'programming',
    typescript: 'programming',
    react: 'web-development',
    'react js': 'web-development',
    sql: 'database',
    mongodb: 'database',
    'data structures': 'dsa',
    algorithms: 'dsa',
    'time and space complexity': 'dsa',
    docker: 'cloud-devops',
    git: 'cloud-devops',
    'machine learning': 'ai-ml',
    communication: 'communication',
    'problem solving': 'problem-solving',
    'professional skills': 'professional-skills',
  }

  return aliasMap[lookup] || 'programming'
}

function findSkillCategoryId(skillName = '') {
  const lookup = normalizeAssessmentSkillName(skillName)

  for (const category of SKILL_CATEGORIES) {
    const exactMatch = category.skills.some(
      (skill) => normalizeAssessmentSkillName(skill.name) === lookup,
    )
    if (exactMatch) {
      return category.id
    }
  }

  return normalizeCategoryId(lookup)
}

function normalizeAssessmentSkill(skill, fallbackCategory = 'programming') {
  if (!skill || !String(skill.name || '').trim()) return null

  const name = String(skill.name).trim()
  const proficiency = skill.proficiency || 'Intermediate'
  const category = normalizeCategoryId(skill.category || findSkillCategoryId(name) || fallbackCategory)

  return {
    id: skill.id || `skill-${encodeURIComponent(normalizeAssessmentSkillName(name))}`,
    name,
    category,
    proficiency,
    verified: Boolean(skill.verified),
    confidenceRating:
      skill.confidenceRating ?? (PROFICIENCY_META[proficiency]?.level || 2),
    checklist: Array.isArray(skill.checklist) && skill.checklist.length > 0
      ? skill.checklist
      : ['Self Assessed'],
  }
}

function mergeAssessmentSkills(existingSkills = [], profileSkills = []) {
  const merged = new Map()

  ;(existingSkills || []).forEach((skill) => {
    const item = normalizeAssessmentSkill(skill)
    if (!item) return
    merged.set(normalizeAssessmentSkillName(item.name), item)
  })

  ;(profileSkills || []).forEach((profileSkill) => {
    if (!profileSkill || !profileSkill.name) return

    const key = normalizeAssessmentSkillName(profileSkill.name)
    const existing = merged.get(key)
    const mappedSkill = normalizeAssessmentSkill({
      ...profileSkill,
      category: profileSkill.category || findSkillCategoryId(profileSkill.name),
      proficiency: profileSkill.proficiency || 'Intermediate',
    })

    if (!mappedSkill) return

    if (existing) {
      merged.set(key, {
        ...existing,
        ...mappedSkill,
        name: existing.name || mappedSkill.name,
        category: existing.category || mappedSkill.category,
        proficiency: existing.proficiency || mappedSkill.proficiency,
        checklist:
          Array.isArray(existing.checklist) && existing.checklist.length > 0
            ? existing.checklist
            : mappedSkill.checklist,
      })
      return
    }

    merged.set(key, mappedSkill)
  })

  return Array.from(merged.values())
}

export function getAssessmentStorageKey(studentId = 'student-001') {
  return `${ASSESSMENT_KEY_PREFIX}${studentId}`
}

/**
 * Calculates domain scores (0-100) for each of the 10 categories
 */
export function calculateCategoryScores(skills = []) {
  const scoreMap = {}

  SKILL_CATEGORIES.forEach((category) => {
    const categorySkills = skills.filter(
      (s) => normalizeCategoryId(s.category) === category.id && s.proficiency,
    )
    if (categorySkills.length === 0) {
      scoreMap[category.id] = {
        id: category.id,
        name: category.name,
        shortName: category.name.split(' ')[0],
        score: 0,
        assessedCount: 0,
        totalAvailable: category.skills.length,
        status: 'Not Assessed',
        accentColor: category.accentColor,
      }
      return
    }

    const totalPoints = categorySkills.reduce((sum, s) => {
      const meta = PROFICIENCY_META[s.proficiency] || PROFICIENCY_META.Intermediate
      return sum + meta.percent
    }, 0)

    const avgScore = Math.round(totalPoints / categorySkills.length)

    let status = 'Emerging'
    if (avgScore >= 80) status = 'Mastery'
    else if (avgScore >= 65) status = 'Proficient'
    else if (avgScore >= 45) status = 'Developing'

    scoreMap[category.id] = {
      id: category.id,
      name: category.name,
      shortName: category.name.split(' ')[0],
      score: avgScore,
      assessedCount: categorySkills.length,
      totalAvailable: category.skills.length,
      status,
      accentColor: category.accentColor,
    }
  })

  return scoreMap
}

/**
 * Calculates overall competency index across all assessed skills (0-100)
 */
export function calculateOverallCompetency(skills = []) {
  const activeSkills = skills.filter((s) => s.proficiency)
  if (activeSkills.length === 0) return 0

  const totalPoints = activeSkills.reduce((sum, s) => {
    const meta = PROFICIENCY_META[s.proficiency] || PROFICIENCY_META.Intermediate
    return sum + meta.percent
  }, 0)

  return Math.min(100, Math.round(totalPoints / activeSkills.length))
}

/**
 * Categorizes assessed skills into strengths, growth areas, and distribution counts
 */
export function analyzeSkillDistribution(skills = []) {
  const activeSkills = skills.filter((s) => s.proficiency)

  const distribution = {
    Beginner: 0,
    Intermediate: 0,
    Advanced: 0,
    Expert: 0,
  }

  const strengths = []
  const growthAreas = []

  activeSkills.forEach((skill) => {
    const prof = skill.proficiency || 'Intermediate'
    if (distribution[prof] !== undefined) {
      distribution[prof] += 1
    }

    if (prof === 'Advanced' || prof === 'Expert') {
      strengths.push(skill)
    } else if (prof === 'Beginner') {
      growthAreas.push(skill)
    }
  })

  return {
    totalAssessed: activeSkills.length,
    distribution,
    strengths,
    growthAreas,
  }
}

/**
 * Loads student assessment from localStorage, or seeds from defaults and profile
 */
export function loadStudentAssessment(studentId = 'student-001') {
  try {
    const key = getAssessmentStorageKey(studentId)
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null

    let assessment
    if (raw) {
      assessment = JSON.parse(raw)
    } else {
      assessment = {
        ...structuredClone(defaultStudentAssessment),
        studentId,
        assessedSkills: [],
      }
    }

    assessment.studentId = studentId
    assessment.targetRoleId = assessment.targetRoleId || defaultStudentAssessment.targetRoleId || 'full-stack-sde'
    assessment.assessedSkills = Array.isArray(assessment.assessedSkills)
      ? assessment.assessedSkills.map((skill) => normalizeAssessmentSkill(skill)).filter(Boolean)
      : []

    return assessment
  } catch (err) {
    console.error('Failed to load student assessment:', err)
    return {
      ...structuredClone(defaultStudentAssessment),
      studentId,
      assessedSkills: [],
    }
  }
}

/**
 * Saves student assessment to localStorage and broadcasts update event
 */
export function saveStudentAssessment(assessment, studentId = 'student-001') {
  try {
    const key = getAssessmentStorageKey(studentId)
    const record = {
      ...assessment,
      studentId,
      assessedSkills: Array.isArray(assessment?.assessedSkills)
        ? assessment.assessedSkills.map((skill) => normalizeAssessmentSkill(skill)).filter(Boolean)
        : [],
      lastAssessedAt: new Date().toISOString(),
    }

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(record))
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('student-assessment-updated', { detail: record }))
    }

    return record
  } catch (err) {
    console.error('Failed to save student assessment:', err)
    return assessment
  }
}

/**
 * Synchronizes assessment skills back into the student profile
 */
export function syncAssessmentToProfile(assessment, _studentId = 'student-001') {
  try {
    const profile = loadStudentProfile()
    if (!profile) return null

    const existingMap = new Map((profile.skills || []).map((s) => [s.name.toLowerCase(), s]))

    const updatedProfileSkills = (assessment.assessedSkills || [])
      .filter((s) => s.proficiency)
      .map((s) => {
        const existing = existingMap.get(s.name.toLowerCase())
        return {
          id: existing?.id || s.id || `skill-${Date.now()}-${encodeURIComponent(s.name.toLowerCase())}`,
          name: s.name,
          proficiency: s.proficiency,
          category: s.category,
        }
      })

    const updatedProfile = {
      ...profile,
      skills: updatedProfileSkills,
    }

    saveStudentProfile(updatedProfile)
    return updatedProfile
  } catch (err) {
    console.error('Failed to sync assessment to profile:', err)
    return null
  }
}

/**
 * Resets student assessment to initial seed state
 */
export function syncProfileToAssessment(assessment, studentId = 'student-001') {
  try {
    const profile = loadStudentProfile()
    const previousSkills = Array.isArray(assessment?.assessedSkills) ? assessment.assessedSkills : []
    const profileSkills = Array.isArray(profile?.skills) ? profile.skills : []

    const nextAssessment = {
      ...(assessment || structuredClone(defaultStudentAssessment)),
      studentId,
      assessedSkills: mergeAssessmentSkills(previousSkills, profileSkills),
    }

    saveStudentAssessment(nextAssessment, studentId)
    return nextAssessment
  } catch (err) {
    console.error('Failed to sync profile to assessment:', err)
    return assessment || { ...structuredClone(defaultStudentAssessment), studentId, assessedSkills: [] }
  }
}

export function resetStudentAssessment(studentId = 'student-001') {
  try {
    const key = getAssessmentStorageKey(studentId)
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key)
    }

    const fresh = {
      ...structuredClone(defaultStudentAssessment),
      studentId,
      lastAssessedAt: new Date().toISOString(),
      assessedSkills: [],
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('student-assessment-updated', { detail: fresh }))
    }
    return fresh
  } catch (err) {
    console.error('Failed to reset student assessment:', err)
    return {
      ...structuredClone(defaultStudentAssessment),
      studentId,
      assessedSkills: [],
    }
  }
}
