import { defaultStudentProfile } from '../data/defaultStudentProfile.js'
import { SKILL_CATEGORIES } from '../data/skillAssessmentTaxonomy.js'

const STORAGE_KEY = 'skillbridge-student-profile'

function isFilled(value) {
  return String(value ?? '').trim().length > 0
}

function normalizeProfileSkillCategory(category = '') {
  const lookup = String(category || '').trim().toLowerCase()
  if (!lookup) return 'programming'

  const direct = SKILL_CATEGORIES.find(
    (cat) => cat.id.toLowerCase() === lookup || cat.name.toLowerCase() === lookup,
  )
  if (direct) return direct.id

  const aliasMap = {
    programming: 'programming',
    'data structures': 'dsa',
    'data structures & algorithms': 'dsa',
    database: 'database',
    sql: 'database',
    react: 'web-development',
    'web development': 'web-development',
    'backend development': 'backend-development',
    cloud: 'cloud-devops',
    devops: 'cloud-devops',
    'artificial intelligence': 'ai-ml',
    'machine learning': 'ai-ml',
    communication: 'communication',
    'problem solving': 'problem-solving',
    'professional skills': 'professional-skills',
  }

  return aliasMap[lookup] || 'programming'
}

export function normalizeSkill(skill, index = 0) {
  if (!skill) return null
  if (typeof skill === 'string') {
    const trimmed = skill.trim()
    return {
      id: `skill-${index}-${encodeURIComponent(trimmed.toLowerCase().replace(/[^a-z0-9]/g, '-'))}`,
      name: trimmed,
      proficiency: 'Intermediate',
      category: 'programming',
      status: 'assessment-required',
      assessmentCompleted: false,
      verified: false,
      score: null,
      percentage: null,
      skillGaps: [],
      recommendations: [],
    }
  }
  const name = String(skill.name || '').trim()
  const fallbackId = `skill-${index}-${encodeURIComponent(name.toLowerCase().replace(/[^a-z0-9]/g, '-'))}`
  const id = skill.id || fallbackId
  let proficiency = skill.proficiency
  if (!proficiency) {
    if (typeof skill.level === 'number') {
      proficiency =
        skill.level >= 90
          ? 'Expert'
          : skill.level >= 75
            ? 'Advanced'
            : skill.level >= 50
              ? 'Intermediate'
              : 'Beginner'
    } else {
      proficiency = 'Intermediate'
    }
  }
  const category = normalizeProfileSkillCategory(skill.category)
  const status = skill.status || (skill.verified || skill.assessmentCompleted ? 'verified' : 'assessment-required')
  const assessmentCompleted = Boolean(skill.assessmentCompleted || skill.verified || skill.score || skill.percentage)
  const isVerified = Boolean(skill.verified || status === 'verified')
  return {
    id,
    name,
    proficiency,
    category,
    status,
    verified: isVerified,
    assessmentCompleted,
    score: typeof skill.score === 'number' ? skill.score : skill.score || null,
    percentage: typeof skill.percentage === 'number' ? skill.percentage : skill.percentage || null,
    skillGaps: Array.isArray(skill.skillGaps) ? skill.skillGaps : [],
    recommendations: Array.isArray(skill.recommendations) ? skill.recommendations : [],
  }
}

export function normalizeProject(project, index = 0) {
  if (!project) return null
  return {
    id: project.id || `project-${index}-${Date.now()}`,
    title: String(project.title || '').trim(),
    description: String(project.description || '').trim(),
    technologies: String(project.technologies || project.partner || '').trim(),
    status: project.status || 'Ongoing',
  }
}

export function getProfileSectionStatus(profile) {
  const basicFields = [
    { key: 'name', label: 'Full name', filled: isFilled(profile?.name) },
    { key: 'college', label: 'College / University', filled: isFilled(profile?.college) },
    { key: 'degree', label: 'Degree', filled: isFilled(profile?.degree) },
    { key: 'branch', label: 'Branch / Discipline', filled: isFilled(profile?.branch) },
    { key: 'yearOfStudy', label: 'Year of study', filled: isFilled(profile?.yearOfStudy) },
    { key: 'email', label: 'Email address', filled: isFilled(profile?.email) },
    { key: 'location', label: 'Location', filled: isFilled(profile?.location) },
  ]
  const basicComplete = basicFields.every((f) => f.filled)

  const hasSkills = Array.isArray(profile?.skills) && profile.skills.length > 0
  const skillsValid = hasSkills && profile.skills.every((s) => isFilled(s.name) && isFilled(s.proficiency))
  const skillsComplete = skillsValid

  const academicFields = [
    { key: 'cgpa', label: 'CGPA / Grade', filled: isFilled(profile?.cgpa) },
    { key: 'graduationYear', label: 'Graduation Year', filled: isFilled(profile?.graduationYear) },
    { key: 'coursework', label: 'Relevant Coursework', filled: isFilled(profile?.coursework) },
  ]
  const academicComplete = academicFields.every((f) => f.filled)

  const hasProjects = Array.isArray(profile?.projects) && profile.projects.length > 0
  const projectsValid =
    hasProjects &&
    profile.projects.every(
      (p) => isFilled(p.title) && isFilled(p.description) && isFilled(p.technologies) && isFilled(p.status),
    )
  const projectsComplete = projectsValid

  const resumeComplete = Boolean(profile?.resume?.uploaded && isFilled(profile?.resume?.fileName))

  const sections = [
    { id: 'basic', title: 'Basic Information', complete: basicComplete, weight: 20 },
    { id: 'skills', title: 'Skills & Proficiency', complete: skillsComplete, weight: 25 },
    { id: 'academic', title: 'Academic Information', complete: academicComplete, weight: 20 },
    { id: 'projects', title: 'Projects Portfolio', complete: projectsComplete, weight: 20 },
    { id: 'resume', title: 'Resume & Documents', complete: resumeComplete, weight: 15 },
  ]

  const completedWeight = sections.reduce(
    (acc, sec) => acc + (sec.complete ? sec.weight : 0),
    0,
  )

  return {
    percentage: Math.min(100, Math.round(completedWeight)),
    sections,
    basicComplete,
    skillsComplete,
    academicComplete,
    projectsComplete,
    resumeComplete,
  }
}

export function getProfileCompletion(profile) {
  return getProfileSectionStatus(profile).percentage
}

export function loadStudentProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return {
        ...structuredClone(defaultStudentProfile),
        skills: defaultStudentProfile.skills.map(normalizeSkill).filter(Boolean),
        projects: defaultStudentProfile.projects.map(normalizeProject).filter(Boolean),
      }
    }
    const parsed = JSON.parse(raw)
    const rawSkills = Array.isArray(parsed.skills) ? parsed.skills : defaultStudentProfile.skills
    const normalizedSkills = rawSkills.map(normalizeSkill).filter(Boolean)
    const rawProjects = Array.isArray(parsed.projects) ? parsed.projects : defaultStudentProfile.projects
    const normalizedProjects = rawProjects.map(normalizeProject).filter(Boolean)

    return {
      ...structuredClone(defaultStudentProfile),
      ...parsed,
      skills: normalizedSkills,
      projects: normalizedProjects,
      resume: {
        ...defaultStudentProfile.resume,
        ...(parsed.resume ?? {}),
      },
    }
  } catch {
    return {
      ...structuredClone(defaultStudentProfile),
      skills: defaultStudentProfile.skills.map(normalizeSkill).filter(Boolean),
      projects: defaultStudentProfile.projects.map(normalizeProject).filter(Boolean),
    }
  }
}

export function saveStudentProfile(profile) {
  try {
    const cleanedProfile = {
      ...profile,
      skills: Array.isArray(profile?.skills) ? profile.skills.map(normalizeSkill).filter(Boolean) : [],
      projects: Array.isArray(profile?.projects) ? profile.projects.map(normalizeProject).filter(Boolean) : [],
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedProfile))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('student-profile-updated', { detail: cleanedProfile }))
    }
    return getProfileCompletion(cleanedProfile)
  } catch (err) {
    console.error('Failed to save profile to localStorage:', err)
    return getProfileCompletion(profile)
  }
}

export function resetStudentProfile() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    const resetData = {
      ...structuredClone(defaultStudentProfile),
      skills: defaultStudentProfile.skills.map(normalizeSkill).filter(Boolean),
      projects: defaultStudentProfile.projects.map(normalizeProject).filter(Boolean),
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('student-profile-updated', { detail: resetData }))
    }
    return resetData
  } catch (err) {
    console.error('Failed to reset profile:', err)
    return structuredClone(defaultStudentProfile)
  }
}

export function syncAssessmentAndProfile(newAssessmentSkills = []) {
  const profile = loadStudentProfile()
  const existingSkillsMap = new Map()

    ; (profile.skills || []).forEach((s) => {
      if (s && s.name) {
        existingSkillsMap.set(s.name.toLowerCase().trim(), s)
      }
    })

  newAssessmentSkills.forEach((s) => {
    if (s && s.name) {
      const key = s.name.toLowerCase().trim()
      existingSkillsMap.set(key, {
        id: s.id || `skill-${encodeURIComponent(key)}`,
        name: s.name.trim(),
        proficiency: s.proficiency || 'Intermediate',
        category: s.category || 'Programming',
      })
    }
  })

  const mergedSkills = Array.from(existingSkillsMap.values())
  profile.skills = mergedSkills

  saveStudentProfile(profile)
  return profile
}

export function syncAssessmentToProfile(assessedSkillsInput) {
  const skillsList = Array.isArray(assessedSkillsInput)
    ? assessedSkillsInput
    : Array.isArray(assessedSkillsInput?.assessedSkills)
      ? assessedSkillsInput.assessedSkills
      : []

  return syncAssessmentAndProfile(skillsList)
}
