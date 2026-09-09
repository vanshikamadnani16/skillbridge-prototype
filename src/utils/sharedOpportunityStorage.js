import { collegeOpportunitiesData } from '../data/collegeOpportunitiesData.js'
import { industryApplications, opportunityData as industryOpportunityData } from '../data/industryData.js'
import { loadCollegeStudents, saveCollegeStudents } from './collegeStudentsStorage.js'
import { loadStudentProfile, saveStudentProfile } from './studentProfileStorage.js'

const SHARED_OPPORTUNITIES_KEY = 'skillbridge_shared_opportunities'
const SHARED_APPLICATIONS_KEY = 'skillbridge_shared_applications'

export function normalizeCollegeOpportunityToShared(op, index = 0) {
  const title = op.role || op.title || 'Opportunity'
  const company = op.company || 'Nexora Labs'
  const type = op.type || 'Internship'
  const location = op.location || 'Bangalore / Hybrid'
  const mode = op.mode || (location.toLowerCase().includes('remote') ? 'Remote' : 'Hybrid')

  return {
    id: op.id || `shared-opp-${index}`,
    title,
    role: title,
    company,
    type,
    description: op.description || 'Opportunity shared from college.',
    location,
    mode,
    requiredSkills: Array.isArray(op.requiredSkills) ? op.requiredSkills : [],
    qualification: op.qualification || op.eligibleDepartments?.join(' / ') || 'B.Tech / B.E. students',
    experience: op.experience || 'No prior experience required',
    stipendOrSalary: op.stipend || op.stipendOrSalary || '₹45,000 / month',
    duration: op.duration || '6 months',
    deadline: op.deadline || 'TBD',
    status: op.status || 'Active',
    sharedWithStudents: Boolean(op.sharedWithStudents),
    applicantsCount: op.applicantsCount || op.applicants || 0,
    shortlistedCount: op.shortlistedCount || 0,
    applicants: Array.isArray(op.applicants) ? op.applicants : [],
    logo: op.logo || company.slice(0, 2).toUpperCase(),
  }
}

export function normalizeIndustryOpportunityToShared(opportunity, index = 0) {
  return {
    id: opportunity.id || `shared-opp-${index}`,
    title: opportunity.title || 'Opportunity',
    role: opportunity.title || 'Opportunity',
    company: opportunity.company || 'Nexora Labs',
    type: opportunity.type || 'Internship',
    domain: opportunity.domain || opportunity.department || 'Software Development',
    description: opportunity.description || 'Opportunity shared from industry.',
    location: opportunity.location || 'Bengaluru',
    mode: opportunity.mode || 'Hybrid',
    requiredSkills: Array.isArray(opportunity.requiredSkills) ? opportunity.requiredSkills : [],
    preferredSkills: Array.isArray(opportunity.preferredSkills) ? opportunity.preferredSkills : [],
    qualification: opportunity.qualification || 'B.Tech / B.E. students',
    experience: opportunity.experience || 'Fresher',
    stipendOrSalary: opportunity.stipendOrSalary || opportunity.stipend || '₹25,000 / month',
    duration: opportunity.duration || '6 months',
    deadline: opportunity.deadline || 'TBD',
    status: opportunity.status || 'Active',
    sharedWithStudents: Boolean(opportunity.sharedWithStudents),
    applicantsCount: opportunity.applicantsCount || opportunity.applicants || 0,
    shortlistedCount: opportunity.shortlistedCount || opportunity.shortlisted || 0,
    applicants: Array.isArray(opportunity.applicants) ? opportunity.applicants : [],
    logo: opportunity.logo || 'NX',
  }
}

export function seedSharedOpportunities() {
  const collegeSeed = collegeOpportunitiesData.map((opportunity, index) => normalizeCollegeOpportunityToShared(opportunity, index))
  const industrySeed = industryOpportunityData.map((opportunity, index) => normalizeIndustryOpportunityToShared(opportunity, index + collegeSeed.length))
  const seed = [...collegeSeed, ...industrySeed]
  saveSharedOpportunities(seed)
  return seed
}

export function loadSharedOpportunities() {
  try {
    const raw = localStorage.getItem(SHARED_OPPORTUNITIES_KEY)
    if (!raw) {
      return seedSharedOpportunities()
    }

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return seedSharedOpportunities()
    }

    return parsed.map((opportunity, index) => ({
      id: opportunity.id || `shared-opp-${index}`,
      title: opportunity.title || opportunity.role || 'Opportunity',
      role: opportunity.role || opportunity.title || 'Opportunity',
      company: opportunity.company || 'Nexora Labs',
      type: opportunity.type || 'Internship',
      domain: opportunity.domain || opportunity.department || 'General',
      description: opportunity.description || 'Opportunity shared from college.',
      location: opportunity.location || 'Bangalore / Hybrid',
      mode: opportunity.mode || 'Hybrid',
      requiredSkills: Array.isArray(opportunity.requiredSkills) ? opportunity.requiredSkills : [],
      preferredSkills: Array.isArray(opportunity.preferredSkills) ? opportunity.preferredSkills : [],
      qualification: opportunity.qualification || 'B.Tech / B.E. students',
      experience: opportunity.experience || 'No prior experience required',
      stipendOrSalary: opportunity.stipendOrSalary || opportunity.stipend || '₹45,000 / month',
      duration: opportunity.duration || '6 months',
      deadline: opportunity.deadline || 'TBD',
      status: opportunity.status || 'Active',
      sharedWithStudents: Boolean(opportunity.sharedWithStudents),
      applicantsCount: opportunity.applicantsCount || opportunity.applicants || 0,
      shortlistedCount: opportunity.shortlistedCount || opportunity.shortlisted || 0,
      applicants: Array.isArray(opportunity.applicants) ? opportunity.applicants : [],
      logo: opportunity.logo || (opportunity.company || 'N').slice(0, 2).toUpperCase(),
    }))
  } catch {
    return seedSharedOpportunities()
  }
}

export function saveSharedOpportunities(opportunities) {
  try {
    localStorage.setItem(SHARED_OPPORTUNITIES_KEY, JSON.stringify(opportunities))
  } catch {
    return false
  }

  try {
    window.dispatchEvent(new CustomEvent('shared-opportunities-updated'))
  } catch {
    // Ignore non-browser test contexts.
  }

  return true
}

export function seedSharedApplications() {
  const seed = industryApplications.map((app, index) => ({
    ...app,
    id: app.id || `app-${index + 1}`,
    match: app.match ?? 82,
    readiness: app.readiness ?? 82,
    interview: app.interview || null,
  }))
  saveSharedApplications(seed)
  return seed
}

export function loadSharedApplications() {
  try {
    const raw = localStorage.getItem(SHARED_APPLICATIONS_KEY)
    if (!raw) return seedSharedApplications()

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return seedSharedApplications()

    return parsed.map((app) => ({
      ...app,
      studentId: app.studentId || 'student-001',
      opportunityId: app.opportunityId || 'opp-recruiter-001',
      studentName: app.studentName || 'Aarav Mehta',
      opportunityTitle: app.opportunityTitle || 'Software Developer Intern',
      status: app.status || 'Applied',
      interview: app.interview || null,
      appliedAt: app.appliedAt || app.appliedDate || '2026-09-01',
      match: app.match ?? 82,
      readiness: app.readiness ?? 82,
    }))
  } catch {
    return seedSharedApplications()
  }
}

export function saveSharedApplications(applications) {
  try {
    localStorage.setItem(SHARED_APPLICATIONS_KEY, JSON.stringify(applications))
  } catch {
    return false
  }

  try {
    window.dispatchEvent(new CustomEvent('shared-applications-updated'))
  } catch {
    // Ignore non-browser test contexts.
  }

  return true
}

function syncSelectedApplicationToPlacement(application) {
  if (!application || application.status !== 'Selected') return

  const collegeStudents = loadCollegeStudents()
  const matchingStudent = collegeStudents.find((student) => student.id === application.studentId)
  const applicationOpportunity = loadSharedOpportunities().find((opportunity) => opportunity.id === application.opportunityId)
  const placementDate = new Date().toISOString().slice(0, 10)
  const opportunityCompany = applicationOpportunity?.company || 'Nexora Labs'
  const opportunityRole = applicationOpportunity?.role || applicationOpportunity?.title || application.opportunityTitle || 'Opportunity'
  const opportunityPackage = applicationOpportunity?.stipendOrSalary || applicationOpportunity?.stipend || 'Offer'

  if (matchingStudent) {
    const updatedStudents = collegeStudents.map((student) => {
      if (student.id !== application.studentId) return student

      return {
        ...student,
        placementStatus: 'Placed',
        placedCompany: opportunityCompany,
        placedRole: opportunityRole,
        placedPackage: opportunityPackage,
        placementDate,
        offerLetterStatus: 'Verified',
      }
    })
    saveCollegeStudents(updatedStudents)
  }

  const profile = loadStudentProfile()
  if (profile) {
    const updatedProfile = {
      ...profile,
      placementStatus: 'Placed',
      placedCompany: opportunityCompany,
      placedRole: opportunityRole,
      placedPackage: opportunityPackage,
      placementDate,
    }
    saveStudentProfile(updatedProfile)
  }
}

export function updateSharedApplicationStatus(applicationId, status) {
  const applications = loadSharedApplications()
  const current = applications.find((app) => app.id === applicationId)
  if (!current) return applications

  const allowed = {
    Applied: ['Under Review', 'Shortlisted', 'Rejected'],
    'Under Review': ['Shortlisted', 'Rejected'],
    Shortlisted: ['Interview Scheduled', 'Rejected'],
    'Interview Scheduled': ['Selected', 'Rejected'],
    Selected: [],
    Rejected: [],
  }

  if (!allowed[current.status] || !allowed[current.status].includes(status)) {
    return applications
  }

  const next = applications.map((app) => app.id === applicationId ? { ...app, status } : app)
  saveSharedApplications(next)

  if (status === 'Selected') {
    const selectedApp = next.find((app) => app.id === applicationId)
    syncSelectedApplicationToPlacement(selectedApp)
  }

  return next
}

export function scheduleSharedApplicationInterview(applicationId, interviewDetails) {
  const applications = loadSharedApplications()
  const next = applications.map((app) => {
    if (app.id !== applicationId) return app
    return {
      ...app,
      status: 'Interview Scheduled',
      interview: {
        date: interviewDetails.date,
        time: interviewDetails.time,
        mode: interviewDetails.mode,
        meetingLink: interviewDetails.meetingLink || '',
        location: interviewDetails.location || '',
        notes: interviewDetails.notes || '',
      },
    }
  })
  saveSharedApplications(next)
  return next
}

export function getStudentApplications(studentId = 'student-001') {
  return loadSharedApplications().filter((app) => app.studentId === studentId)
}

export function shareOpportunityWithStudents(opportunityId) {
  const opportunities = loadSharedOpportunities()
  const target = opportunities.find((opportunity) => opportunity.id === opportunityId)

  if (!target) return opportunities

  if (target.sharedWithStudents) {
    saveSharedOpportunities(opportunities)
    return opportunities
  }

  const updated = opportunities.map((opportunity) => {
    if (opportunity.id !== opportunityId) return opportunity

    return {
      ...opportunity,
      sharedWithStudents: true,
      visibilityStatus: 'Shared with Students',
      status: 'Active',
    }
  })

  saveSharedOpportunities(updated)

  try {
    window.dispatchEvent(new CustomEvent('shared-opportunities-updated'))
  } catch {
    // Ignore in non-browser/test contexts.
  }

  return updated
}

export function getStudentVisibleSharedOpportunities() {
  return loadSharedOpportunities().filter(
    (opportunity) => opportunity.status === 'Active' && opportunity.sharedWithStudents,
  )
}

export function applyToSharedOpportunity(studentId = 'student-001', opportunityId) {
  const opportunities = loadSharedOpportunities()
  const opportunity = opportunities.find((item) => item.id === opportunityId)
  if (!opportunity) return loadSharedApplications()

  const applications = loadSharedApplications()
  const existing = applications.find(
    (app) => app.studentId === studentId && app.opportunityId === opportunityId,
  )
  if (existing) return applications

  const profile = loadStudentProfile()
  const newApp = {
    id: `app-${Date.now()}`,
    studentId,
    studentName: profile?.name || 'Aarav Mehta',
    opportunityId,
    opportunityTitle: opportunity.title || opportunity.role,
    company: opportunity.company || 'Nexora Labs',
    requiredSkills: opportunity.requiredSkills || [],
    appliedAt: new Date().toISOString().slice(0, 10),
    appliedDate: new Date().toISOString().slice(0, 10),
    match: 82,
    readiness: 82,
    status: 'Applied',
  }

  const nextApplications = [newApp, ...applications]
  saveSharedApplications(nextApplications)

  const applicantCount = nextApplications.filter((app) => app.opportunityId === opportunityId).length
  const updatedOpportunities = opportunities.map((item) =>
    item.id === opportunityId
      ? {
          ...item,
          applicantsCount: applicantCount,
          applicants: nextApplications.filter((app) => app.opportunityId === opportunityId),
        }
      : item,
  )

  saveSharedOpportunities(updatedOpportunities)
  return nextApplications
}
