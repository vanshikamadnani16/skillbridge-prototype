import { initialCollegeStudents } from '../data/collegeStudentsData.js'
import { loadStudentProfile } from './studentProfileStorage.js'
import { calculateOverallCompetency, loadStudentAssessment } from './skillAssessmentStorage.js'
import { calculateRoleReadiness, generateLearningRecommendations } from './skillGapAnalysis.js'

const COLLEGE_STUDENTS_KEY = 'skillbridge_college_students_data'

/**
 * Merge live active student profile / assessment into student-001
 */
function syncWithLiveStudentSession(baseList) {
  try {
    const liveProfile = loadStudentProfile()
    const liveAssessment = loadStudentAssessment('student-001')

    const studentSkills = (liveProfile.skills || []).map((s, idx) => ({
      id: s.id || `s-${idx}`,
      name: s.name,
      proficiency: s.proficiency || 'Intermediate',
      score:
        s.proficiency === 'Expert'
          ? 95
          : s.proficiency === 'Advanced'
          ? 85
          : s.proficiency === 'Intermediate'
          ? 65
          : 45,
      category: s.category || 'Programming',
      verified: true,
    }))

    const overallScore = calculateOverallCompetency(liveAssessment.assessedSkills || []) || 82
    const targetRoleId = liveAssessment.targetRoleId || 'full-stack-sde'
    const gapAnalysis = calculateRoleReadiness(liveAssessment.assessedSkills || studentSkills, targetRoleId)
    const recommendations = generateLearningRecommendations(liveAssessment.assessedSkills || studentSkills, targetRoleId)

    return baseList.map((stu) => {
      if (stu.id === 'student-001') {
        return {
          ...stu,
          name: liveProfile.name || stu.name,
          email: liveProfile.email || stu.email,
          degree: liveProfile.degree || stu.degree,
          department: liveProfile.branch ? (liveProfile.branch.includes('Computer') ? 'CSE' : liveProfile.branch.includes('Information') ? 'IT' : 'CSE') : stu.department,
          departmentFullName: liveProfile.branch || stu.departmentFullName,
          year: liveProfile.yearOfStudy || stu.year,
          cgpa: Number(liveProfile.cgpa) || stu.cgpa,
          keySkills: (liveProfile.skills || []).map((s) => s.name),
          skills: studentSkills.length > 0 ? studentSkills : stu.skills,
          projects: (liveProfile.projects || []).length > 0 ? liveProfile.projects : stu.projects,
          readinessScore: overallScore,
          assessment: {
            overallScore,
            status: 'Assessed',
            targetRole: gapAnalysis.targetRole?.title || stu.assessment?.targetRole || 'Full Stack Developer (SDE)',
            roleReadinessPercent: gapAnalysis.readiness || stu.assessment?.roleReadinessPercent || 84,
            individualScores: (liveAssessment.assessedSkills || []).map((askill) => ({
              skill: askill.name,
              score:
                askill.proficiency === 'Expert'
                  ? 95
                  : askill.proficiency === 'Advanced'
                  ? 85
                  : askill.proficiency === 'Intermediate'
                  ? 65
                  : 45,
              benchmark: 75,
              status: askill.proficiency === 'Expert' || askill.proficiency === 'Advanced' ? 'Exceeds' : 'Near Benchmark',
            })),
          },
          skillGaps: {
            targetRole: gapAnalysis.targetRole?.title || 'Full Stack Developer (SDE)',
            roleReadiness: gapAnalysis.readiness || 84,
            strengths: gapAnalysis.strongSkills?.length > 0 ? gapAnalysis.strongSkills : ['C++', 'Data Structures', 'Python'],
            skillsToImprove: gapAnalysis.missing?.map((m) => m.skillName).length > 0
              ? gapAnalysis.missing.map((m) => m.skillName)
              : ['React', 'Node.js', 'SQL'],
            recommendations: recommendations.map((r) => r.action),
          },
          resume: {
            fileName: liveProfile.resume?.fileName || stu.resume?.fileName || 'Aarav_Mehta_Resume_2026.pdf',
            uploaded: Boolean(liveProfile.resume?.uploaded ?? stu.resume?.uploaded),
            fileSize: liveProfile.resume?.fileSize || '1.2 MB',
            uploadedAt: liveProfile.resume?.uploadedAt || '24 Aug 2026, 04:30 PM',
          },
        }
      }
      return stu
    })
  } catch (err) {
    console.error('Error syncing live student profile into college list:', err)
    return baseList
  }
}

export function loadCollegeStudents() {
  try {
    const raw = localStorage.getItem(COLLEGE_STUDENTS_KEY)
    let list = initialCollegeStudents
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        list = parsed
      }
    }
    return syncWithLiveStudentSession(list)
  } catch {
    return syncWithLiveStudentSession(initialCollegeStudents)
  }
}

export function saveCollegeStudents(students) {
  try {
    localStorage.setItem(COLLEGE_STUDENTS_KEY, JSON.stringify(students))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('college-students-updated', { detail: students }))
    }
    return true
  } catch {
    return false
  }
}

export function updateStudentPlacementStatus(studentId, newStatus) {
  const list = loadCollegeStudents()
  const updated = list.map((student) => {
    if (student.id === studentId) {
      return {
        ...student,
        placementStatus: newStatus,
      }
    }
    return student
  })
  saveCollegeStudents(updated)
  return updated
}

export function addStudentNote(studentId, noteText, author = 'College Admin / TPO') {
  if (!noteText || !noteText.trim()) return null
  const list = loadCollegeStudents()
  const now = new Date()
  const formattedDate = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ', ' +
    now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })

  const newNote = {
    id: `note-${Date.now()}`,
    text: noteText.trim(),
    author,
    createdAt: formattedDate,
  }

  let updatedStudent = null

  const updated = list.map((student) => {
    if (student.id === studentId) {
      const notes = [newNote, ...(student.notes || [])]
      updatedStudent = { ...student, notes }
      return updatedStudent
    }
    return student
  })

  saveCollegeStudents(updated)
  return { updatedList: updated, updatedStudent, newNote }
}

export function resetCollegeStudents() {
  try {
    localStorage.removeItem(COLLEGE_STUDENTS_KEY)
    const synced = syncWithLiveStudentSession(initialCollegeStudents)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('college-students-updated', { detail: synced }))
    }
    return synced
  } catch {
    return initialCollegeStudents
  }
}
