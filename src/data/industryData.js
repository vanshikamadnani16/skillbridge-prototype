import { initialCollegeStudents } from './collegeStudentsData.js'
import { collegeOpportunitiesData } from './collegeOpportunitiesData.js'
import { initialCollaborationsData } from './collegeCollaborationsData.js'

export const industryCompanyProfile = {
  companyName: 'Nexora Labs',
  industry: 'Enterprise Software',
  companyDescription: 'Nexora Labs builds cloud-native analytics, automation, and product intelligence platforms for modern enterprises.',
  location: 'Bengaluru, India',
  website: 'https://nexora.example',
  companySize: '201-500 employees',
  foundedYear: '2019',
  contactPerson: 'Priya Sharma',
  contactEmail: 'recruiting@nexora.example',
  technologiesUsed: 'React, Node.js, Python, AWS, SQL, Docker',
}

export const opportunityData = [
  {
    id: 'opp-recruiter-001',
    title: 'Backend Developer Intern',
    type: 'Internship',
    department: 'CSE / IT',
    description: 'Build APIs and service orchestration for internal product workflows.',
    location: 'Bengaluru / Hybrid',
    mode: 'Hybrid',
    requiredSkills: ['C++', 'Node.js', 'SQL', 'REST APIs'],
    preferredSkills: ['Docker', 'Python'],
    qualification: 'B.Tech / B.E. students in CSE or IT',
    experience: 'No prior experience required',
    stipend: '₹45,000 / month',
    duration: '6 months',
    deadline: '2026-10-15',
    applicants: 42,
    shortlisted: 12,
    status: 'Active',
  },
  {
    id: 'opp-recruiter-002',
    title: 'Data Analyst Trainee',
    type: 'Full-time',
    department: 'Data Science',
    description: 'Create dashboards and business intelligence solutions for CX analytics.',
    location: 'Hyderabad',
    mode: 'On-site',
    requiredSkills: ['Python', 'SQL', 'Data Analytics', 'Excel'],
    preferredSkills: ['Power BI', 'Tableau'],
    qualification: 'B.Tech / M.Sc. / B.Sc. in analytics related fields',
    experience: '0-1 year',
    stipend: '₹11.5 LPA',
    duration: '1 year',
    deadline: '2026-11-05',
    applicants: 30,
    shortlisted: 8,
    status: 'Active',
  },
  {
    id: 'opp-recruiter-003',
    title: 'Software Engineer - Campus',
    type: 'Full-time',
    department: 'Engineering',
    description: 'Develop product features for internal workflow automation and cloud apps.',
    location: 'Bengaluru',
    mode: 'Remote',
    requiredSkills: ['Java', 'React', 'Node.js', 'SQL'],
    preferredSkills: ['Spring Boot', 'Cloud Computing'],
    qualification: 'B.Tech in CSE / IT only',
    experience: 'Fresher',
    stipend: '₹18.0 LPA',
    duration: 'Permanent',
    deadline: '2026-10-24',
    applicants: 54,
    shortlisted: 14,
    status: 'Draft',
  },
]

export const industryApplications = [
  {
    id: 'app-001',
    studentId: 'student-001',
    studentName: 'Aarav Mehta',
    opportunityId: 'opp-recruiter-001',
    opportunityTitle: 'Backend Developer Intern',
    appliedDate: '2026-09-01',
    match: 82,
    readiness: 82,
    status: 'Applied',
    interview: null,
  },
  {
    id: 'app-002',
    studentId: 'student-002',
    studentName: 'Priya Sharma',
    opportunityId: 'opp-recruiter-002',
    opportunityTitle: 'Data Analyst Trainee',
    appliedDate: '2026-09-03',
    match: 94,
    readiness: 91,
    status: 'Shortlisted',
    interview: null,
  },
  {
    id: 'app-003',
    studentId: 'student-005',
    studentName: 'Devendra Choudhary',
    opportunityId: 'opp-recruiter-003',
    opportunityTitle: 'Software Engineer - Campus',
    appliedDate: '2026-09-04',
    match: 78,
    readiness: 94,
    status: 'Under Review',
    interview: null,
  },
]

export const industryCollaborations = initialCollaborationsData.map((item) => ({
  ...item,
  company: 'Nexora Labs',
  collaborationType: 'Research & Internship',
}))

export const industryStudents = initialCollegeStudents.map((student) => ({
  ...student,
  availability: 'Available',
  experience: student.projects?.length || 0,
}))

export const industryOpportunities = opportunityData.map((opportunity) => ({
  ...opportunity,
  company: 'Nexora Labs',
  applicantsCount: opportunity.applicants,
  shortlistedCount: opportunity.shortlisted,
}))

export const industryDashboardMetrics = {
  activeOpportunities: 12,
  totalApplicants: 486,
  shortlistedCandidates: 74,
  activeCollaborations: 8,
}

export const industryActivity = [
  '12 new applications received for Backend Developer Intern',
  '5 candidates shortlisted for Software Engineer',
  'College collaboration request received from ABC Institute',
  'New student matched with Data Analyst opportunity',
]
