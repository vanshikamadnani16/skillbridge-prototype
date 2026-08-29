import {
  PROFICIENCY_LEVELS,
  PROFICIENCY_META,
  TARGET_ROLES,
} from '../data/skillAssessmentTaxonomy.js'

function normalizeSkillName(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function getTargetRoleById(roleId = 'full-stack-sde') {
  return TARGET_ROLES.find((role) => role.id === roleId) || TARGET_ROLES[0]
}

export function calculateRoleReadiness(assessedSkills = [], roleId = 'full-stack-sde') {
  const targetRole = getTargetRoleById(roleId)
  const requiredSkills = Array.isArray(targetRole?.requiredSkills) ? targetRole.requiredSkills : []

  const comparison = requiredSkills.map((req) => {
    const studentSkill = (assessedSkills || []).find(
      (skill) => normalizeSkillName(skill.name) === normalizeSkillName(req.name),
    )

    const currentLevel = studentSkill?.proficiency || null
    const requiredLevel = req.requiredLevel
    const currentIndex = currentLevel ? PROFICIENCY_LEVELS.indexOf(currentLevel) : -1
    const requiredIndex = PROFICIENCY_LEVELS.indexOf(requiredLevel)

    let status = 'Missing'
    let contribution = 0

    if (!studentSkill) {
      status = 'Missing'
      contribution = 0
    } else if (currentIndex >= requiredIndex) {
      status = 'Matched'
      contribution = 100
    } else if (currentIndex >= 0) {
      status = 'Partial'
      contribution = Math.round(((currentIndex + 1) / (requiredIndex + 1)) * 100)
    }

    return {
      skillName: req.name,
      currentLevel,
      requiredLevel,
      currentPercent: currentLevel ? PROFICIENCY_META[currentLevel]?.percent || 0 : 0,
      requiredPercent: PROFICIENCY_META[requiredLevel]?.percent || 0,
      status,
      contribution,
      studentSkill,
    }
  })

  const matched = comparison.filter((item) => item.status === 'Matched')
  const partial = comparison.filter((item) => item.status === 'Partial')
  const missing = comparison.filter((item) => item.status === 'Missing')

  const readiness = comparison.length
    ? Math.round(
        comparison.reduce((sum, item) => sum + item.contribution, 0) / comparison.length,
      )
    : 0

  return {
    targetRole,
    matched,
    partial,
    missing,
    comparison,
    readiness,
    strongSkills: matched.map((item) => item.skillName),
  }
}

export function identifySkillGaps(assessedSkills = [], roleId = 'full-stack-sde') {
  return calculateRoleReadiness(assessedSkills, roleId)
}

function buildRecommendation(skillName) {
  const lookup = normalizeSkillName(skillName)

  if (lookup.includes('node') || lookup.includes('express')) {
    return 'Build a small Node.js service and practice REST endpoints, routing, and async error handling.'
  }

  if (lookup.includes('react')) {
    return 'Create a small React UI with state, hooks, and API integration to strengthen component patterns.'
  }

  if (lookup.includes('sql') || lookup.includes('database')) {
    return 'Practice joins, subqueries, normalization, and query optimization with a small relational schema.'
  }

  if (lookup.includes('mongo') || lookup.includes('nosql')) {
    return 'Learn document modeling, aggregation pipelines, and database integration in a project-based exercise.'
  }

  if (lookup.includes('python')) {
    return 'Solve Python-focused data and automation problems and reinforce production-ready coding patterns.'
  }

  if (lookup.includes('java')) {
    return 'Complete Java OOP and backend workflows with Spring or core enterprise application exercises.'
  }

  if (lookup.includes('c++')) {
    return 'Practice STL usage, memory management, and algorithmic problem solving in C++ projects.'
  }

  if (lookup.includes('cloud') || lookup.includes('docker') || lookup.includes('aws')) {
    return 'Set up a CI/CD workflow and deploy a small containerized app to a cloud environment.'
  }

  if (lookup.includes('machine learning') || lookup.includes('ai') || lookup.includes('llm')) {
    return 'Complete a focused ML or LLM project and evaluate model quality with real metrics.'
  }

  if (lookup.includes('api') || lookup.includes('rest')) {
    return 'Practice REST API design, authentication, validation, and integration with a front-end or service.'
  }

  if (lookup.includes('css') || lookup.includes('tailwind') || lookup.includes('frontend')) {
    return 'Build responsive interfaces and refine layout, accessibility, and performance patterns.'
  }

  return `Practice ${skillName} in a small project and compare your implementation against the target role benchmark.`
}

export function generateLearningRecommendations(assessedSkills = [], roleId = 'full-stack-sde') {
  const result = calculateRoleReadiness(assessedSkills, roleId)
  const gaps = [...result.partial, ...result.missing]

  return gaps.map((item, index) => ({
    id: `${item.skillName}-${index}`,
    skillName: item.skillName,
    status: item.status,
    action: buildRecommendation(item.skillName),
    priority: item.status === 'Missing' ? 'High' : 'Medium',
  }))
}
