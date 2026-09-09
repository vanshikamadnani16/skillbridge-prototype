export const topStudentSkills = [
  { skill: 'C++', studentCount: 780, proficiencyAvg: '78%', category: 'Programming' },
  { skill: 'Python', studentCount: 742, proficiencyAvg: '81%', category: 'Programming & AI' },
  { skill: 'Java', studentCount: 650, proficiencyAvg: '74%', category: 'Programming' },
  { skill: 'Data Structures', studentCount: 820, proficiencyAvg: '79%', category: 'Computer Science' },
  { skill: 'SQL', studentCount: 590, proficiencyAvg: '68%', category: 'Databases' },
  { skill: 'React', studentCount: 430, proficiencyAvg: '64%', category: 'Web Development' },
  { skill: 'Machine Learning', studentCount: 380, proficiencyAvg: '62%', category: 'AI & Data' },
  { skill: 'Node.js', studentCount: 290, proficiencyAvg: '58%', category: 'Web Development' },
]

export const industryDemandedSkills = [
  { skill: 'Python', demandWeight: 92, openRoles: 54, growth: '+18%' },
  { skill: 'Java', demandWeight: 88, openRoles: 48, growth: '+12%' },
  { skill: 'SQL', demandWeight: 85, openRoles: 46, growth: '+15%' },
  { skill: 'React', demandWeight: 84, openRoles: 42, growth: '+22%' },
  { skill: 'Node.js', demandWeight: 81, openRoles: 39, growth: '+25%' },
  { skill: 'Cloud Computing (AWS/GCP)', demandWeight: 90, openRoles: 51, growth: '+34%' },
  { skill: 'Docker & DevOps', demandWeight: 78, openRoles: 35, growth: '+28%' },
  { skill: 'Data Analytics & Power BI', demandWeight: 75, openRoles: 31, growth: '+19%' },
]

export const skillGapOverview = [
  {
    skill: 'Cloud Computing (AWS/GCP/Azure)',
    studentsNeedingImprovement: 278,
    severity: 'High',
    industryDemandScore: 90,
    currentProficiencyScore: 48,
    gapDelta: 42,
    recommendedAction: 'Organize AWS Cloud Practitioner Bootcamp & Hands-on Labs',
  },
  {
    skill: 'Node.js & Backend Architecture',
    studentsNeedingImprovement: 231,
    severity: 'High',
    industryDemandScore: 81,
    currentProficiencyScore: 52,
    gapDelta: 29,
    recommendedAction: 'Incorporate RESTful API Design & Microservices in 5th sem lab',
  },
  {
    skill: 'Data Analytics & BI Tools',
    studentsNeedingImprovement: 192,
    severity: 'Medium',
    industryDemandScore: 75,
    currentProficiencyScore: 54,
    gapDelta: 21,
    recommendedAction: 'Introduce Power BI / Tableau elective module',
  },
  {
    skill: 'React & Frontend Frameworks',
    studentsNeedingImprovement: 184,
    severity: 'Medium',
    industryDemandScore: 84,
    currentProficiencyScore: 64,
    gapDelta: 20,
    recommendedAction: 'Weekend React/Next.js Hackathon with Industry Mentors',
  },
  {
    skill: 'SQL & Database Optimization',
    studentsNeedingImprovement: 146,
    severity: 'Low',
    industryDemandScore: 85,
    currentProficiencyScore: 68,
    gapDelta: 17,
    recommendedAction: 'Advanced Query Optimization & Indexing workshops',
  },
]

export const skillReadinessDistribution = [
  { name: 'Placement Ready (80%+)', count: 420, percent: 39.8, color: '#0f9d8e' },
  { name: 'Proficient (60-79%)', count: 485, percent: 45.9, color: '#3b82f6' },
  { name: 'Developing (40-59%)', count: 120, percent: 11.4, color: '#f59e0b' },
  { name: 'Novice (<40%)', count: 31, percent: 2.9, color: '#ef4444' },
]

export const departmentReadinessData = [
  { department: 'CSE', readinessAvg: 85, placedRate: 94, totalStudents: 380 },
  { department: 'IT', readinessAvg: 82, placedRate: 91, totalStudents: 240 },
  { department: 'ECE', readinessAvg: 77, placedRate: 83, totalStudents: 270 },
  { department: 'EE', readinessAvg: 74, placedRate: 76, totalStudents: 180 },
  { department: 'ME', readinessAvg: 71, placedRate: 72, totalStudents: 178 },
]

export const supplyVsDemandComparison = [
  { skill: 'Python', supplyScore: 81, demandScore: 92 },
  { skill: 'Java', supplyScore: 74, demandScore: 88 },
  { skill: 'C++', supplyScore: 78, demandScore: 65 },
  { skill: 'SQL', supplyScore: 68, demandScore: 85 },
  { skill: 'React', supplyScore: 64, demandScore: 84 },
  { skill: 'Node.js', supplyScore: 52, demandScore: 81 },
  { skill: 'Cloud', supplyScore: 48, demandScore: 90 },
  { skill: 'Data Analytics', supplyScore: 54, demandScore: 75 },
]
