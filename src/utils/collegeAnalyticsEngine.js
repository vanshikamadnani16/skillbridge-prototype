/**
 * SkillBridge College Skill Analytics Engine
 * Connects: Student Skills -> Assessment Results -> Skill Gaps -> Industry Demand -> Institutional Insights
 */

// 1. Core Gap Calculation Logic
export function calculateSkillGap(industryDemand = 0, studentReadiness = 0) {
  const demand = Number.isFinite(Number(industryDemand)) ? Number(industryDemand) : 0
  const readiness = Number.isFinite(Number(studentReadiness)) ? Number(studentReadiness) : 0
  const gap = demand - readiness

  return Number.isFinite(gap) ? Math.round(gap) : 0
}

// 2. Severity Classification Logic
export function classifyGapSeverity(gap = 0) {
  const safeGap = Number.isFinite(Number(gap)) ? Number(gap) : 0
  if (safeGap >= 30) return 'High'
  if (safeGap >= 15) return 'Medium'
  return 'Low'
}

export function getSeverityBadgeStyle(severity = 'Low') {
  switch (severity) {
    case 'High':
      return {
        label: 'High Gap',
        className: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/10',
        barColor: '#ef4444',
        textColor: 'text-rose-600',
      }
    case 'Medium':
      return {
        label: 'Medium Gap',
        className: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10',
        barColor: '#f59e0b',
        textColor: 'text-amber-600',
      }
    case 'Low':
    default:
      return {
        label: 'Low Gap',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10',
        barColor: '#10b981',
        textColor: 'text-emerald-600',
      }
  }
}

// Master Skill Taxonomy and Baseline Demands across Industries
export const MASTER_ANALYTICS_SKILLS = [
  {
    id: 'skill-cpp',
    name: 'C++',
    category: 'Core Programming',
    baseDemand: 65,
    openRoles: 32,
    growth: '+8%',
    deptWeights: { CSE: 1.15, IT: 1.05, ECE: 1.1, ME: 0.8, CE: 0.6 },
    yearMultipliers: { '1st Year': 0.65, '2nd Year': 0.85, '3rd Year': 1.05, '4th Year': 1.1 },
    baseReadiness: 78,
  },
  {
    id: 'skill-python',
    name: 'Python',
    category: 'Programming & AI',
    baseDemand: 86,
    openRoles: 54,
    growth: '+18%',
    deptWeights: { CSE: 1.1, IT: 1.15, ECE: 0.95, ME: 0.85, CE: 0.7 },
    yearMultipliers: { '1st Year': 0.6, '2nd Year': 0.85, '3rd Year': 1.08, '4th Year': 1.15 },
    baseReadiness: 72,
  },
  {
    id: 'skill-dsa',
    name: 'Data Structures',
    category: 'Computer Science',
    baseDemand: 85,
    openRoles: 48,
    growth: '+14%',
    deptWeights: { CSE: 1.2, IT: 1.15, ECE: 0.9, ME: 0.6, CE: 0.5 },
    yearMultipliers: { '1st Year': 0.5, '2nd Year': 0.8, '3rd Year': 1.1, '4th Year': 1.18 },
    baseReadiness: 69,
  },
  {
    id: 'skill-sql',
    name: 'SQL',
    category: 'Databases',
    baseDemand: 82,
    openRoles: 46,
    growth: '+15%',
    deptWeights: { CSE: 1.1, IT: 1.18, ECE: 0.8, ME: 0.65, CE: 0.6 },
    yearMultipliers: { '1st Year': 0.45, '2nd Year': 0.75, '3rd Year': 1.05, '4th Year': 1.12 },
    baseReadiness: 61,
  },
  {
    id: 'skill-java',
    name: 'Java',
    category: 'Enterprise Programming',
    baseDemand: 75,
    openRoles: 40,
    growth: '+10%',
    deptWeights: { CSE: 1.12, IT: 1.15, ECE: 0.85, ME: 0.6, CE: 0.5 },
    yearMultipliers: { '1st Year': 0.5, '2nd Year': 0.8, '3rd Year': 1.05, '4th Year': 1.1 },
    baseReadiness: 55,
  },
  {
    id: 'skill-react',
    name: 'React',
    category: 'Web Development',
    baseDemand: 78,
    openRoles: 42,
    growth: '+22%',
    deptWeights: { CSE: 1.15, IT: 1.2, ECE: 0.75, ME: 0.5, CE: 0.4 },
    yearMultipliers: { '1st Year': 0.35, '2nd Year': 0.7, '3rd Year': 1.1, '4th Year': 1.15 },
    baseReadiness: 42,
  },
  {
    id: 'skill-node',
    name: 'Node.js',
    category: 'Backend Development',
    baseDemand: 71,
    openRoles: 39,
    growth: '+25%',
    deptWeights: { CSE: 1.15, IT: 1.2, ECE: 0.7, ME: 0.45, CE: 0.35 },
    yearMultipliers: { '1st Year': 0.3, '2nd Year': 0.65, '3rd Year': 1.05, '4th Year': 1.15 },
    baseReadiness: 31,
  },
  {
    id: 'skill-cloud',
    name: 'Cloud Computing',
    category: 'Cloud & Infrastructure',
    baseDemand: 65,
    openRoles: 51,
    growth: '+34%',
    deptWeights: { CSE: 1.1, IT: 1.2, ECE: 0.85, ME: 0.55, CE: 0.45 },
    yearMultipliers: { '1st Year': 0.25, '2nd Year': 0.55, '3rd Year': 0.95, '4th Year': 1.2 },
    baseReadiness: 24,
  },
  {
    id: 'skill-data-analytics',
    name: 'Data Analytics',
    category: 'Data & BI',
    baseDemand: 70,
    openRoles: 34,
    growth: '+19%',
    deptWeights: { CSE: 1.05, IT: 1.1, ECE: 0.9, ME: 0.8, CE: 0.75 },
    yearMultipliers: { '1st Year': 0.35, '2nd Year': 0.7, '3rd Year': 1.05, '4th Year': 1.15 },
    baseReadiness: 48,
  },
  {
    id: 'skill-docker',
    name: 'Docker & DevOps',
    category: 'DevOps & Containers',
    baseDemand: 64,
    openRoles: 28,
    growth: '+26%',
    deptWeights: { CSE: 1.15, IT: 1.18, ECE: 0.8, ME: 0.5, CE: 0.4 },
    yearMultipliers: { '1st Year': 0.2, '2nd Year': 0.5, '3rd Year': 0.95, '4th Year': 1.2 },
    baseReadiness: 28,
  },
  {
    id: 'skill-ml',
    name: 'Machine Learning',
    category: 'AI & Data Science',
    baseDemand: 68,
    openRoles: 36,
    growth: '+30%',
    deptWeights: { CSE: 1.18, IT: 1.12, ECE: 0.9, ME: 0.7, CE: 0.5 },
    yearMultipliers: { '1st Year': 0.25, '2nd Year': 0.6, '3rd Year': 1.05, '4th Year': 1.2 },
    baseReadiness: 38,
  },
  {
    id: 'skill-cad',
    name: 'AutoCAD / SolidWorks',
    category: 'Engineering Design',
    baseDemand: 58,
    openRoles: 22,
    growth: '+8%',
    deptWeights: { CSE: 0.2, IT: 0.2, ECE: 0.4, ME: 1.8, CE: 1.6 },
    yearMultipliers: { '1st Year': 0.6, '2nd Year': 0.85, '3rd Year': 1.1, '4th Year': 1.15 },
    baseReadiness: 46,
  },
]

// Department Mapping Metadata
export const DEPARTMENT_OPTIONS = [
  { id: 'All', name: 'All Departments', shortCode: 'All', totalStudents: 1248 },
  { id: 'CSE', name: 'Computer Science & Engineering', shortCode: 'CSE', totalStudents: 380 },
  { id: 'IT', name: 'Information Technology', shortCode: 'IT', totalStudents: 240 },
  { id: 'ECE', name: 'Electronics & Communication', shortCode: 'ECE', totalStudents: 270 },
  { id: 'ME', name: 'Mechanical Engineering', shortCode: 'ME', totalStudents: 178 },
  { id: 'CE', name: 'Civil Engineering', shortCode: 'CE', totalStudents: 180 },
]

export const YEAR_OPTIONS = [
  { id: 'All', name: 'All Years' },
  { id: '1st Year', name: '1st Year' },
  { id: '2nd Year', name: '2nd Year' },
  { id: '3rd Year', name: '3rd Year' },
  { id: '4th Year', name: '4th Year' },
]

/**
 * Main analytics calculation function based on Department and Year filters
 */
export function computeCollegeAnalytics(department = 'All', year = 'All') {
  // 1. Calculate student population for selected filter
  let cohortTotal = 1248
  let assessedRate = 0.846

  if (department !== 'All') {
    const deptInfo = DEPARTMENT_OPTIONS.find((d) => d.id === department || d.name === department)
    cohortTotal = deptInfo ? deptInfo.totalStudents : 240
  }

  if (year !== 'All') {
    if (department === 'All') {
      cohortTotal = Math.round(cohortTotal / 4)
    } else {
      cohortTotal = Math.round(cohortTotal / 4)
    }
  }

  const cohortAssessed = Math.round(cohortTotal * assessedRate)

  // 2. Calculate skill readiness & demand adjusted by dept & year
  const skillsData = MASTER_ANALYTICS_SKILLS.map((skill) => {
    let deptFactor = 1.0
    if (department !== 'All') {
      deptFactor = skill.deptWeights[department] || 1.0
    }

    let yearFactor = 1.0
    if (year !== 'All') {
      yearFactor = skill.yearMultipliers[year] || 1.0
    }

    // Adjusted student readiness (bounded 5% - 98%)
    const studentReadiness = Math.min(98, Math.max(5, Math.round(skill.baseReadiness * deptFactor * yearFactor)))
    
    // Industry demand is primarily market-wide with slight domain emphasis
    const industryDemand = Math.min(99, Math.max(10, Math.round(skill.baseDemand * (department !== 'All' ? Math.min(1.2, Math.max(0.7, deptFactor)) : 1.0))))

    const gap = calculateSkillGap(industryDemand, studentReadiness)
    const severity = classifyGapSeverity(gap)

    // Estimate students with this skill
    const studentCount = Math.round(cohortTotal * (studentReadiness / 100))
    const studentsNeedingImprovement = Math.round(cohortTotal * (gap / 100))

    return {
      id: skill.id,
      skill: skill.name,
      category: skill.category,
      studentReadiness,
      industryDemand,
      gap,
      severity,
      studentCount,
      studentsNeedingImprovement,
      openRoles: skill.openRoles,
      growth: skill.growth,
    }
  })

  // 3. Top Student Skills (Sorted by student readiness descending)
  const topStudentSkills = [...skillsData]
    .sort((a, b) => b.studentReadiness - a.studentReadiness)
    .slice(0, 7)

  // 4. Industry Skill Demand (Sorted by industry demand descending)
  const industryDemandSkills = [...skillsData]
    .sort((a, b) => b.industryDemand - a.industryDemand)
    .slice(0, 7)

  // 5. Institution Skill Gaps (Sorted by gap descending)
  const institutionGaps = [...skillsData]
    .sort((a, b) => b.gap - a.gap)

  // 6. Skills Tracked & Industry-Aligned Skills counts
  const skillsTracked = MASTER_ANALYTICS_SKILLS.length
  const industryAlignedSkills = skillsData.filter((s) => s.studentReadiness >= 65 && s.industryDemand >= 65).length

  // 7. Student Readiness Distribution
  // Based on student cohort readiness tiers
  const avgReadiness = skillsData.length
    ? Math.round(
        skillsData.reduce((acc, curr) => acc + curr.studentReadiness, 0) / skillsData.length
      )
    : 0

  let highlyReadyPct = 25
  let industryReadyPct = 42
  let needsImprovementPct = 23
  let criticalGapPct = 10

  if (department !== 'All' || year !== 'All') {
    highlyReadyPct = Math.round(Math.min(45, Math.max(12, avgReadiness * 0.38)))
    industryReadyPct = Math.round(Math.min(50, Math.max(25, avgReadiness * 0.58)))
    needsImprovementPct = Math.round(Math.min(35, Math.max(15, (100 - avgReadiness) * 0.45)))
    criticalGapPct = Math.max(5, 100 - (highlyReadyPct + industryReadyPct + needsImprovementPct))
  }

  const readinessDistribution = [
    {
      name: 'Highly Ready (80%+)',
      percent: highlyReadyPct,
      count: Math.round(cohortAssessed * (highlyReadyPct / 100)),
      color: '#0f9d8e', // Teal
      description: 'Ready for top-tier product and technical engineering roles',
    },
    {
      name: 'Industry Ready (60-79%)',
      percent: industryReadyPct,
      count: Math.round(cohortAssessed * (industryReadyPct / 100)),
      color: '#0284c7', // Sky blue
      description: 'Meets standard corporate campus recruitment requirements',
    },
    {
      name: 'Needs Improvement (40-59%)',
      percent: needsImprovementPct,
      count: Math.round(cohortAssessed * (needsImprovementPct / 100)),
      color: '#f59e0b', // Amber
      description: 'Requires focused project work and lab assignments',
    },
    {
      name: 'Critical Gap (<40%)',
      percent: criticalGapPct,
      count: Math.round(cohortAssessed * (criticalGapPct / 100)),
      color: '#ef4444', // Rose
      description: 'Needs foundational bootcamps and remedial workshops',
    },
  ]

  // 8. Students by Skill
  let studentsBySkill = []
  if (department === 'All' && year === 'All') {
    studentsBySkill = [
      { id: 'skill-cpp', skill: 'C++', category: 'Core Programming', studentCount: 820 },
      { id: 'skill-python', skill: 'Python', category: 'Programming & AI', studentCount: 745 },
      { id: 'skill-sql', skill: 'SQL', category: 'Databases', studentCount: 610 },
      { id: 'skill-react', skill: 'React', category: 'Web Development', studentCount: 420 },
      { id: 'skill-node', skill: 'Node.js', category: 'Backend Development', studentCount: 285 },
      { id: 'skill-cloud', skill: 'Cloud Computing', category: 'Cloud & Infrastructure', studentCount: 190 },
    ]
  } else {
    studentsBySkill = [...skillsData]
      .sort((a, b) => b.studentCount - a.studentCount)
      .slice(0, 6)
  }

  // 9. Recommended Institutional Actions (Rule-based from calculated gaps)
  const recommendations = generateInstitutionalActions(institutionGaps, department, year)

  return {
    cohortTotal,
    cohortAssessed,
    skillsTracked,
    industryAlignedSkills,
    avgReadiness,
    topStudentSkills,
    industryDemandSkills,
    institutionGaps,
    readinessDistribution,
    studentsBySkill,
    recommendations,
  }
}

/**
 * Rule-based recommendations derived dynamically from calculated skill gaps
 */
function generateInstitutionalActions(gaps = [], department = 'All', _year = 'All') {
  const actions = []

  // Rule 1: High Gap in React or Modern Frontend
  const reactGap = gaps.find((g) => g.skill.includes('React'))
  if (reactGap && reactGap.gap >= 25) {
    actions.push({
      id: 'act-react',
      skill: 'React & Frontend',
      gapDelta: reactGap.gap,
      severity: reactGap.severity,
      title: 'Organize an Advanced React & Full-Stack Component Bootcamp',
      action: `Introduce a 4-week weekend workshop with partner industry mentors covering state management, async hooks, and modern frontend deployment.`,
      targetGroup: department === 'All' ? 'CSE & IT (2nd / 3rd Year)' : `${department} Students`,
      priority: 'High Priority',
      expectedImpact: `Bridge ${reactGap.gap}% gap for ~${reactGap.studentsNeedingImprovement} students before upcoming campus hiring drives.`,
    })
  }

  // Rule 2: High Gap in Cloud Computing / DevOps
  const cloudGap = gaps.find((g) => g.skill.includes('Cloud'))
  if (cloudGap && cloudGap.gap >= 25) {
    actions.push({
      id: 'act-cloud',
      skill: 'Cloud Computing',
      gapDelta: cloudGap.gap,
      severity: cloudGap.severity,
      title: 'Incorporate Cloud Practitioner & Containerization Practical Labs',
      action: `Set up subsidized AWS / GCP cloud sandbox credits and integrate containerized microservice deployments into the 5th/6th semester curriculum.`,
      targetGroup: '3rd & 4th Year Engineering',
      priority: 'High Priority',
      expectedImpact: `Address ${cloudGap.gap}% gap and elevate cloud project readiness across ${cloudGap.studentsNeedingImprovement} eligible candidates.`,
    })
  }

  // Rule 3: High Gap in Node.js / Backend
  const nodeGap = gaps.find((g) => g.skill.includes('Node.js'))
  if (nodeGap && nodeGap.gap >= 20) {
    actions.push({
      id: 'act-node',
      skill: 'Node.js & Backend',
      gapDelta: nodeGap.gap,
      severity: nodeGap.severity,
      title: 'Introduce RESTful Microservices & Distributed APIs Elective',
      action: `Integrate hands-on API design, asynchronous event loops, and database connection pooling into weekly laboratory assignments.`,
      targetGroup: 'CSE / IT Cohorts',
      priority: 'High Priority',
      expectedImpact: `Upskill ~${nodeGap.studentsNeedingImprovement} students in high-demand backend architecture.`,
    })
  }

  // Rule 4: SQL / Database Optimization (Medium or High Gap)
  const sqlGap = gaps.find((g) => g.skill.includes('SQL'))
  if (sqlGap && sqlGap.gap >= 12) {
    actions.push({
      id: 'act-sql',
      skill: 'SQL & Databases',
      gapDelta: sqlGap.gap,
      severity: sqlGap.severity,
      title: 'Increase Relational Query Optimization & Indexing Project Work',
      action: `Conduct dedicated hack-lab sessions on database query planning, multi-table joins, subqueries, and transaction isolation levels.`,
      targetGroup: '2nd & 3rd Year',
      priority: 'Medium Priority',
      expectedImpact: `Reinforce database fundamentals to meet 82% industry benchmark demand.`,
    })
  }

  // Rule 5: Data Analytics & BI Tools
  const analyticsGap = gaps.find((g) => g.skill.includes('Analytics'))
  if (analyticsGap && analyticsGap.gap >= 15) {
    actions.push({
      id: 'act-analytics',
      skill: 'Data Analytics',
      gapDelta: analyticsGap.gap,
      severity: analyticsGap.severity,
      title: 'Launch Power BI & Business Intelligence Certification Sprint',
      action: `Partner with corporate advisory firms (e.g. Deloitte) to offer case-study based data visualization and KPI dashboard electives.`,
      targetGroup: 'All Departments (Interdisciplinary)',
      priority: 'Medium Priority',
      expectedImpact: `Qualify non-CS and CS students for high-volume advisory & analyst recruitment drives.`,
    })
  }

  // Rule 6: Core Engineering / CAD Simulation (if ME / CE selected)
  if (department === 'ME' || department === 'CE') {
    actions.push({
      id: 'act-cad',
      skill: 'FEA & Simulation',
      gapDelta: 22,
      severity: 'Medium',
      title: 'Expand Finite Element Analysis (FEA) & Additive Prototyping Labs',
      action: `Integrate ANSYS structural & thermal simulation workflows with digital twin hardware validation.`,
      targetGroup: `${department} 3rd Year`,
      priority: 'High Priority',
      expectedImpact: `Align student mechanical portfolio projects directly with automotive EV recruiters (Tata Motors, Bosch).`,
    })
  }

  return actions
}
