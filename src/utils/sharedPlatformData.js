import { initialCollegeStudents } from '../data/collegeStudentsData.js'
import { initialCollaborationsData } from '../data/collegeCollaborationsData.js'
import { opportunityData, industryApplications } from '../data/industryData.js'

const SHARED_DATA_KEY = 'skillbridge_shared_platform_data'

const defaultOpportunityMap = opportunityData.map((opp) => ({
  ...opp,
  company: 'Nexora Labs',
  logo: 'NL',
  role: opp.title,
  title: opp.title,
  department: opp.department,
  applicantsCount: opp.applicants,
  shortlistedCount: opp.shortlisted,
  visibilityStatus: opp.status === 'Draft' ? 'Draft' : 'Active',
  sharedWithCollege: false,
  sharedWithStudents: false,
  eligibleDepartments: ['CSE', 'IT'],
  minCgpa: 7.5,
}))

export function makeDefaultPlatformData() {
  return {
    students: initialCollegeStudents,
    opportunities: defaultOpportunityMap,
    applications: industryApplications,
    collaborations: initialCollaborationsData,
  }
}

export function loadPlatformData() {
  try {
    const raw = localStorage.getItem(SHARED_DATA_KEY)
    if (!raw) {
      const seed = makeDefaultPlatformData()
      localStorage.setItem(SHARED_DATA_KEY, JSON.stringify(seed))
      return seed
    }

    const parsed = JSON.parse(raw)
    return {
      students: Array.isArray(parsed.students) ? parsed.students : initialCollegeStudents,
      opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : defaultOpportunityMap,
      applications: Array.isArray(parsed.applications) ? parsed.applications : industryApplications,
      collaborations: Array.isArray(parsed.collaborations) ? parsed.collaborations : initialCollaborationsData,
    }
  } catch (err) {
    return makeDefaultPlatformData()
  }
}

export function savePlatformData(data) {
  try {
    localStorage.setItem(SHARED_DATA_KEY, JSON.stringify(data))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('platform-data-updated', { detail: data }))
      window.dispatchEvent(new CustomEvent('college-collaborations-updated', { detail: data.collaborations }))
    }
    return true
  } catch {
    return false
  }
}

export function updateApplicationStatus(applicationId, status) {
  const data = loadPlatformData()
  const nextApplications = data.applications.map((app) => {
    if (app.id !== applicationId) return app

    const nextApp = {
      ...app,
      status,
      interview: status === 'Interview Scheduled' ? app.interview || { date: '', time: '', mode: 'Virtual', details: '' } : app.interview,
    }

    if (status === 'Selected') {
      const matchingStudent = data.students.find((s) => s.id === app.studentId)
      if (matchingStudent) {
        matchingStudent.placementStatus = 'Placed'
        matchingStudent.placedCompany = app.opportunityTitle
      }
    }

    return nextApp
  })

  data.applications = nextApplications
  savePlatformData(data)
  return nextApplications
}

export function scheduleInterviewInData(applicationId, payload) {
  const data = loadPlatformData()
  const nextApplications = data.applications.map((app) => {
    if (app.id !== applicationId) return app

    return {
      ...app,
      status: 'Interview Scheduled',
      interview: {
        ...(app.interview || {}),
        ...payload,
      },
    }
  })

  data.applications = nextApplications
  savePlatformData(data)
  return nextApplications
}

export function scheduleInterview(applicationId, payload) {
  return scheduleInterviewInData(applicationId, payload)
}

export function createOpportunityFromIndustry(opportunity) {
  const data = loadPlatformData()
  const newOpportunity = {
    ...opportunity,
    id: opportunity.id || `opp-${Date.now()}`,
    company: opportunity.company || 'Nexora Labs',
    logo: opportunity.logo || 'NL',
    role: opportunity.role || opportunity.title,
    title: opportunity.title || opportunity.role,
    requiredSkills: Array.isArray(opportunity.requiredSkills) ? opportunity.requiredSkills : [],
    type: opportunity.type || 'Full-time',
    status: opportunity.status || 'Active',
    visibilityStatus: opportunity.visibilityStatus || 'Active',
    applicantsCount: opportunity.applicantsCount || 0,
    shortlistedCount: opportunity.shortlistedCount || 0,
    sharedWithCollege: true,
    sharedWithStudents: opportunity.visibilityStatus === 'Shared with Students',
  }

  data.opportunities = [newOpportunity, ...data.opportunities]
  savePlatformData(data)
  return data.opportunities
}

export function shareOpportunityWithCollege(opportunityId) {
  const data = loadPlatformData()
  data.opportunities = data.opportunities.map((opportunity) => {
    if (opportunity.id !== opportunityId) return opportunity
    return {
      ...opportunity,
      visibilityStatus: 'Shared with College',
      sharedWithCollege: true,
    }
  })
  savePlatformData(data)
  return data.opportunities
}

export function shareOpportunityWithStudents(opportunityId) {
  const data = loadPlatformData()
  data.opportunities = data.opportunities.map((opportunity) => {
    if (opportunity.id !== opportunityId) return opportunity
    return {
      ...opportunity,
      visibilityStatus: 'Shared with Students',
      sharedWithStudents: true,
      sharedWithCollege: true,
      status: 'Active',
    }
  })
  savePlatformData(data)
  return data.opportunities
}

export function approveOrRejectCollaboration(collaborationId, status) {
  const data = loadPlatformData()
  data.collaborations = data.collaborations.map((collaboration) => {
    if (collaboration.id !== collaborationId) return collaboration

    return {
      ...collaboration,
      status: status === 'Approved' ? 'In Progress' : status,
      collegeStatus: status === 'Approved' ? 'Active Collaboration' : 'Rejected',
      industryStatus: status === 'Approved' ? 'Approved / Active' : 'Rejected',
    }
  })
  savePlatformData(data)
  return data.collaborations
}

export function updateStudentPlacementStatus(studentId, newStatus) {
  const data = loadPlatformData()
  data.students = data.students.map((student) => {
    if (student.id !== studentId) return student
    return {
      ...student,
      placementStatus: newStatus,
      placedCompany: newStatus === 'Placed' ? student.placedCompany || 'Nexora Labs' : student.placedCompany,
    }
  })
  savePlatformData(data)
  return data.students
}

export function applyToOpportunity(studentId, opportunityId) {
  const data = loadPlatformData()
  const student = data.students.find((item) => item.id === studentId)
  const opportunity = data.opportunities.find((item) => item.id === opportunityId)

  if (!student || !opportunity) return data.applications

  const existing = data.applications.find(
    (app) => app.studentId === studentId && app.opportunityId === opportunityId,
  )

  if (existing) return data.applications

  const newApp = {
    id: `app-${Date.now()}`,
    studentId: student.id,
    studentName: student.name,
    opportunityId: opportunity.id,
    opportunityTitle: opportunity.title || opportunity.role,
    appliedDate: new Date().toISOString().slice(0, 10),
    match: 100,
    readiness: student.readinessScore || 82,
    status: 'Applied',
    interview: null,
  }

  data.applications = [newApp, ...data.applications]
  savePlatformData(data)
  return data.applications
}
