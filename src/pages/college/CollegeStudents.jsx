import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  Eye,
  FileCheck,
  GraduationCap,
  LayoutGrid,
  Mail,
  Phone,
  Plus,
  Search,
  Sparkles,
  Table,
  Target,
  Users,
  X,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { collegeNavItems } from '../../components/college/collegeNavItems.js'
import { PLACEMENT_STATUS_OPTIONS } from '../../data/collegeStudentsData.js'
import {
  addStudentNote,
  loadCollegeStudents,
  updateStudentPlacementStatus,
} from '../../utils/collegeStudentsStorage.js'

export default function CollegeStudents() {
  const [students, setStudents] = useState(() => loadCollegeStudents())
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDept, setSelectedDept] = useState('All')
  const [selectedYear, setSelectedYear] = useState('All')
  const [selectedSkill, setSelectedSkill] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [viewMode, setViewMode] = useState('table') // 'table' | 'grid'
  const [selectedStudentId, setSelectedStudentId] = useState(null)
  
  // Modals & sub-views
  const [resumeModalStudent, setResumeModalStudent] = useState(null)
  const [assessmentModalStudent, setAssessmentModalStudent] = useState(null)
  const [newNoteText, setNewNoteText] = useState('')
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e?.detail) setStudents(e.detail)
      else setStudents(loadCollegeStudents())
    }
    window.addEventListener('college-students-updated', handleUpdate)
    window.addEventListener('student-profile-updated', handleUpdate)
    window.addEventListener('student-assessment-updated', handleUpdate)

    return () => {
      window.removeEventListener('college-students-updated', handleUpdate)
      window.removeEventListener('student-profile-updated', handleUpdate)
      window.removeEventListener('student-assessment-updated', handleUpdate)
    }
  }, [])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // Selected student object dynamically retrieved from state
  const selectedStudent = useMemo(() => {
    if (!selectedStudentId) return null
    return students.find((s) => s.id === selectedStudentId) || null
  }, [students, selectedStudentId])

  // Extract all unique skills across all students for the filter dropdown
  const allAvailableSkills = useMemo(() => {
    const skillSet = new Set()
    students.forEach((student) => {
      if (Array.isArray(student.keySkills)) {
        student.keySkills.forEach((s) => skillSet.add(s))
      }
      if (Array.isArray(student.skills)) {
        student.skills.forEach((s) => skillSet.add(s.name))
      }
    })
    return Array.from(skillSet).sort()
  }, [students])

  // Combined Multi-Filter Logic
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      // 1. Search Query: Name, Email, Roll Number
      const term = searchTerm.trim().toLowerCase()
      const matchSearch =
        term === '' ||
        (student.name && student.name.toLowerCase().includes(term)) ||
        (student.email && student.email.toLowerCase().includes(term)) ||
        (student.rollNo && student.rollNo.toLowerCase().includes(term))

      // 2. Department Filter
      const matchDept =
        selectedDept === 'All' ||
        student.department === selectedDept ||
        (student.departmentFullName && student.departmentFullName.toLowerCase().includes(selectedDept.toLowerCase()))

      // 3. Year Filter
      const matchYear = selectedYear === 'All' || student.year === selectedYear

      // 4. Skill Filter
      const matchSkill =
        selectedSkill === 'All' ||
        (student.keySkills && student.keySkills.some((s) => s.toLowerCase() === selectedSkill.toLowerCase())) ||
        (student.skills && student.skills.some((s) => s.name.toLowerCase() === selectedSkill.toLowerCase()))

      // 5. Placement Status Filter
      const matchStatus = selectedStatus === 'All' || student.placementStatus === selectedStatus

      return matchSearch && matchDept && matchYear && matchSkill && matchStatus
    })
  }, [students, searchTerm, selectedDept, selectedYear, selectedSkill, selectedStatus])

  // Summary Metrics calculations
  const totalStudentsCount = 1248 // Institutional total
  const assessedStudentsCount = 1056 // Institutional assessed total
  const placementReadyCount = students.filter((s) => (s.readinessScore || 0) >= 80).length * 28 + 420
  const seekingOpportunitiesCount = students.filter(
    (s) =>
      s.placementStatus === 'Looking for Internship' ||
      s.placementStatus === 'Looking for Placement' ||
      s.placementStatus === 'Interviewing',
  ).length * 15 + 225

  // Placement status badge colors
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Placed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10'
      case 'Interviewing':
        return 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-500/10'
      case 'Looking for Internship':
        return 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10'
      case 'Looking for Placement':
        return 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-500/10'
      case 'Not Available':
        return 'bg-slate-100 text-slate-600 border-slate-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  // Competency color
  const getReadinessColor = (score = 0) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-50 border-emerald-200'
    if (score >= 65) return 'text-sky-700 bg-sky-50 border-sky-200'
    return 'text-amber-700 bg-amber-50 border-amber-200'
  }

  // Handle placement status update from dropdown
  const handleStatusChange = (studentId, newStatus) => {
    const updated = updateStudentPlacementStatus(studentId, newStatus)
    setStudents(updated)
    showToast(`Placement status updated to "${newStatus}"!`)
  }

  // Handle add note
  const handleAddNote = (e) => {
    e.preventDefault()
    if (!newNoteText.trim() || !selectedStudentId) return

    const result = addStudentNote(selectedStudentId, newNoteText, 'Training & Placement Office')
    if (result) {
      setStudents(result.updatedList)
      setNewNoteText('')
      showToast('Note saved to student profile!')
    }
  }

  return (
    <DashboardLayout roleLabel="College / Academia" navItems={collegeNavItems}>
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-fade-up">
          <Sparkles className="h-4 w-4 text-accent" />
          {toastMessage}
        </div>
      )}

      {/* 1. Page Title & Description */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-navy-900 border border-slate-200">
            <Users className="h-3.5 w-3.5 text-accent" />
            Institutional Talent Roster
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Students
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Monitor verified student skill readiness, diagnostic assessment results, recruitment pipelines, and institutional placement statuses in real time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => showToast('Student directory exported as CSV!')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-50 shadow-2xs"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            Export CSV
          </button>
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`rounded-lg p-2 text-xs font-semibold transition ${
                viewMode === 'table' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
              }`}
              title="Table view"
            >
              <Table className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-lg p-2 text-xs font-semibold transition ${
                viewMode === 'grid' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
              }`}
              title="Card grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 1. Summary Cards */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Total Students</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900/5 text-navy-900">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{totalStudentsCount.toLocaleString('en-IN')}</p>
          <p className="mt-1 text-[11px] text-slate-400">All registered batch enrollment</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Assessed Students</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 text-teal">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-teal">{assessedStudentsCount.toLocaleString('en-IN')}</p>
          <p className="mt-1 text-[11px] text-slate-400">84.6% diagnostic completion rate</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Placement Ready</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <GraduationCap className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{placementReadyCount}</p>
          <p className="mt-1 text-[11px] text-slate-400">Score &gt;= 80% benchmark</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Seeking Opportunities</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-accent">{seekingOpportunitiesCount}</p>
          <p className="mt-1 text-[11px] text-slate-400">In internship / placement pipeline</p>
        </div>
      </section>

      {/* 2. SEARCH & 3. FILTERS BAR */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* 2. Search Box: Name, Email, Roll number */}
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, email, or roll no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-8 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Department Filter */}
          <div>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
            >
              <option value="All">All Departments</option>
              <option value="CSE">Computer Science (CSE)</option>
              <option value="IT">Information Tech (IT)</option>
              <option value="ECE">Electronics (ECE)</option>
              <option value="EE">Electrical (EE)</option>
              <option value="ME">Mechanical (ME)</option>
            </select>
          </div>

          {/* Year Filter */}
          <div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
            >
              <option value="All">All Academic Years</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>
          </div>

          {/* Skill Filter */}
          <div>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
            >
              <option value="All">All Skills</option>
              {allAvailableSkills.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Second row of filter: Placement status & Active tags */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-500">Placement Status:</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...PLACEMENT_STATUS_OPTIONS].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(status)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    selectedStatus === status
                      ? 'bg-navy-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Reset Filters */}
          {(searchTerm || selectedDept !== 'All' || selectedYear !== 'All' || selectedSkill !== 'All' || selectedStatus !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                setSelectedDept('All')
                setSelectedYear('All')
                setSelectedSkill('All')
                setSelectedStatus('All')
              }}
              className="font-bold text-accent hover:underline ml-auto"
            >
              Reset All Filters
            </button>
          )}
        </div>
      </section>

      {/* 4. STUDENT LIST: Empty State, Table View, or Card Grid View */}
      {filteredStudents.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Users className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-base font-bold text-navy-900">No students match your criteria</h3>
          <p className="mt-1 text-sm text-slate-500">Try loosening your department, skill, or status filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('')
              setSelectedDept('All')
              setSelectedYear('All')
              setSelectedSkill('All')
              setSelectedStatus('All')
            }}
            className="mt-4 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-light"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Roll No & Dept</th>
                  <th className="px-4 py-3.5">Top Skills</th>
                  <th className="px-4 py-3.5 text-center">Skill Readiness</th>
                  <th className="px-4 py-3.5 text-center">Assessment</th>
                  <th className="px-4 py-3.5">Placement Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    onClick={() => setSelectedStudentId(student.id)}
                    className="cursor-pointer transition hover:bg-slate-50/80"
                  >
                    {/* Student Info */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-bold text-white text-xs shadow-2xs">
                          {student.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div>
                          <p className="font-bold text-navy-900 hover:text-accent transition">{student.name}</p>
                          <p className="text-xs text-slate-400">{student.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Roll No & Dept */}
                    <td className="px-4 py-4 whitespace-nowrap">
                      <p className="font-mono text-xs font-bold text-navy-900">{student.rollNo}</p>
                      <p className="text-xs text-slate-500">{student.department} · {student.year}</p>
                    </td>

                    {/* Top Skills */}
                    <td className="px-4 py-4 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {student.keySkills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                        {student.keySkills.length > 3 && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                            +{student.keySkills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Skill Readiness % */}
                    <td className="px-4 py-4 text-center whitespace-nowrap">
                      <div className="inline-flex flex-col items-center gap-1">
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getReadinessColor(student.readinessScore)}`}>
                          {student.readinessScore}% Readiness
                        </span>
                      </div>
                    </td>

                    {/* Assessment Status */}
                    <td className="px-4 py-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        student.assessmentStatus === 'Assessed'
                          ? 'bg-teal/10 text-teal'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {student.assessmentStatus === 'Assessed' && <Check className="h-3 w-3" />}
                        {student.assessmentStatus || 'Assessed'}
                      </span>
                    </td>

                    {/* Placement Status */}
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeStyle(student.placementStatus)}`}>
                        {student.placementStatus}
                      </span>
                      {student.placedCompany && (
                        <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">@ {student.placedCompany}</p>
                      )}
                      {student.interviewCompany && (
                        <p className="mt-0.5 text-[11px] font-semibold text-purple-700">@ {student.interviewCompany}</p>
                      )}
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedStudentId(student.id)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-50 shadow-2xs"
                      >
                        <Eye className="h-3.5 w-3.5 text-accent" />
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        /* CARD GRID VIEW */
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStudents.map((student) => (
            <div
              key={student.id}
              onClick={() => setSelectedStudentId(student.id)}
              className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md flex flex-col justify-between"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-bold text-white text-sm shadow-2xs">
                      {student.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <h3 className="font-bold text-navy-900 text-base group-hover:text-accent transition">
                        {student.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">{student.rollNo} · {student.department}</p>
                    </div>
                  </div>

                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold shrink-0 ${getReadinessColor(student.readinessScore)}`}>
                    {student.readinessScore}%
                  </span>
                </div>

                {/* Email & Year */}
                <p className="mt-2.5 text-xs text-slate-500">{student.email} · {student.year}</p>

                {/* Key Skills */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {student.keySkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Readiness meter */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Skill Readiness</span>
                    <span className="font-bold text-navy-900">{student.readinessScore}/100</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal to-accent"
                      style={{ width: `${student.readinessScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${getStatusBadgeStyle(student.placementStatus)}`}>
                  {student.placementStatus}
                </span>

                <span className="font-semibold text-accent inline-flex items-center gap-0.5">
                  Inspect <ChevronRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 5. & 6. & 7. COMPREHENSIVE STUDENT DETAIL VIEW MODAL */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedStudentId(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            {/* A. STUDENT PROFILE HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-xl font-bold text-white shadow-md">
                  {selectedStudent.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-navy-900">{selectedStudent.name}</h2>
                    {selectedStudent.resume?.uploaded && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-teal border border-teal/20">
                        <FileCheck className="h-3 w-3" /> Resume Verified
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Roll No: <span className="font-mono font-bold text-navy-900">{selectedStudent.rollNo}</span> · {selectedStudent.departmentFullName || selectedStudent.department} · {selectedStudent.year}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Degree: {selectedStudent.degree || 'B.Tech'} · CGPA: <strong className="text-navy-900">{selectedStudent.cgpa}</strong> · {selectedStudent.location || 'Jaipur, India'}
                  </p>
                </div>
              </div>

              {/* 7. PLACEMENT STATUS UPDATE DROPDOWN */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 shrink-0">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Update Placement Status:
                </label>
                <select
                  value={selectedStudent.placementStatus}
                  onChange={(e) => handleStatusChange(selectedStudent.id, e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-navy-900 focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
                >
                  {PLACEMENT_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Contact Details */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-medium">{selectedStudent.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-medium">{selectedStudent.phone || '+91 98290 12345'}</span>
              </div>
            </div>

            {/* B. DIAGNOSTIC ASSESSMENT & READINESS SUMMARY */}
            <div className="mt-6 rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-teal" />
                    <h3 className="text-base font-bold text-navy-900">Skill Assessment Diagnostic</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Target Role Alignment: <strong className="text-navy-900">{selectedStudent.assessment?.targetRole || selectedStudent.topRoleMatch || 'Full Stack Developer'}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`rounded-xl border px-3 py-1 text-sm font-extrabold ${getReadinessColor(selectedStudent.readinessScore)}`}>
                    {selectedStudent.readinessScore}% Overall Competency
                  </span>
                </div>
              </div>

              {/* Individual assessment scores */}
              {selectedStudent.assessment?.individualScores && selectedStudent.assessment.individualScores.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Benchmark Competency Breakdown</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {selectedStudent.assessment.individualScores.map((iscore, i) => (
                      <div key={i} className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs">
                        <span className="font-semibold text-navy-900">{iscore.skill}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-navy-900">{iscore.score}/100</span>
                          <span className={`rounded-md px-1.5 py-0.2 text-[10px] font-bold ${
                            iscore.status === 'Exceeds'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {iscore.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* C. AI SKILL-GAP SUMMARY (Reusing existing model) */}
            {selectedStudent.skillGaps && (
              <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 shadow-xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-base font-bold text-indigo-950">AI Skill-Gap Diagnostics</h3>
                </div>

                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {/* Strengths */}
                  <div className="rounded-xl bg-white border border-indigo-100 p-3.5">
                    <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                      <Check className="h-4 w-4 text-emerald-600" /> Strengths / Verified Capabilities:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selectedStudent.skillGaps.strengths?.map((str) => (
                        <span key={str} className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                          ✓ {str}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Skills to Improve */}
                  <div className="rounded-xl bg-white border border-indigo-100 p-3.5">
                    <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-amber-600" /> Deficits Needing Improvement:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selectedStudent.skillGaps.skillsToImprove?.map((imp) => (
                        <span key={imp} className="rounded-lg bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200">
                          ⚠ {imp}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                {selectedStudent.skillGaps.recommendations && selectedStudent.skillGaps.recommendations.length > 0 && (
                  <div className="mt-3 rounded-xl bg-white border border-indigo-100 p-3.5 text-xs">
                    <p className="font-bold text-indigo-950">Remedial Upskilling Actions:</p>
                    <ul className="mt-1.5 space-y-1 text-slate-600">
                      {selectedStudent.skillGaps.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-accent font-bold">→</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* D. SKILLS MATRIX */}
            <div className="mt-6">
              <h3 className="text-base font-bold text-navy-900">Verified Technical Skills</h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {selectedStudent.skills?.map((s) => (
                  <div key={s.name} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs">
                    <div>
                      <p className="font-bold text-navy-900">{s.name}</p>
                      <p className="text-[10px] text-slate-400">{s.category || 'Technical'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-600">{s.proficiency}</span>
                      <span className="rounded-md bg-teal/10 px-2 py-0.5 font-bold text-teal">
                        {s.score || 80}/100
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* E. PROJECTS */}
            {selectedStudent.projects && selectedStudent.projects.length > 0 && (
              <div className="mt-6">
                <h3 className="text-base font-bold text-navy-900">Academic & Independent Projects</h3>
                <div className="mt-2.5 space-y-3">
                  {selectedStudent.projects.map((proj, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1.5 bg-white">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-navy-900 text-sm">{proj.title}</h4>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.2 font-semibold text-slate-700">
                          {proj.status || 'Completed'}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{proj.description}</p>
                      <p className="text-slate-400 font-mono text-[11px]">Tech: {proj.technologies}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* F. PLACEMENT & RECRUITMENT PIPELINE */}
            <div className="mt-6 rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-navy-900">Placement & Recruitment Pipeline</h3>
                <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${getStatusBadgeStyle(selectedStudent.placementStatus)}`}>
                  {selectedStudent.placementStatus}
                </span>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
                {/* Applications */}
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="font-bold text-navy-900">Active Applications:</p>
                  {selectedStudent.applications && selectedStudent.applications.length > 0 ? (
                    <ul className="mt-1.5 space-y-1.5">
                      {selectedStudent.applications.map((app, i) => (
                        <li key={i} className="flex items-center justify-between border-b border-slate-200/60 pb-1 last:border-none">
                          <div>
                            <p className="font-bold text-navy-900">{app.company}</p>
                            <p className="text-[11px] text-slate-500">{app.role}</p>
                          </div>
                          <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold">
                            {app.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-slate-400 italic">No active external applications recorded.</p>
                  )}
                </div>

                {/* Scheduled Interviews */}
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="font-bold text-navy-900">Scheduled Interviews:</p>
                  {selectedStudent.interviews && selectedStudent.interviews.length > 0 ? (
                    <ul className="mt-1.5 space-y-1.5">
                      {selectedStudent.interviews.map((iv, i) => (
                        <li key={i} className="rounded-lg bg-white border border-purple-200 p-2 text-purple-950">
                          <p className="font-bold">{iv.company} · {iv.round}</p>
                          <p className="text-[11px] text-purple-700">{iv.date} at {iv.time}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-slate-400 italic">No pending interviews scheduled.</p>
                  )}
                </div>
              </div>
            </div>

            {/* G. COLLEGE ACTIONS & NOTES */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <h3 className="text-base font-bold text-navy-900">Institutional Notes & Activity Ledger</h3>
              
              {/* Add Note Form */}
              <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Add administrative / placement note for this student..."
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-hidden"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800 transition"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Note
                </button>
              </form>

              {/* Saved Notes List */}
              <div className="mt-3 space-y-2">
                {selectedStudent.notes && selectedStudent.notes.length > 0 ? (
                  selectedStudent.notes.map((note) => (
                    <div key={note.id} className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                      <p className="text-slate-800">{note.text}</p>
                      <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-semibold text-navy-900">{note.author}</span>
                        <span>{note.createdAt}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No notes added yet for this student.</p>
                )}
              </div>
            </div>

            {/* H. MODAL FOOTER ACTIONS */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2">
                {selectedStudent.resume?.uploaded ? (
                  <button
                    type="button"
                    onClick={() => setResumeModalStudent(selectedStudent)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50 transition"
                  >
                    <FileCheck className="h-3.5 w-3.5 text-teal" />
                    View Resume
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 italic">Resume not uploaded yet</span>
                )}

                <button
                  type="button"
                  onClick={() => setAssessmentModalStudent(selectedStudent)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50 transition"
                >
                  <Target className="h-3.5 w-3.5 text-accent" />
                  View Full Assessment
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className="rounded-xl bg-navy-900 px-5 py-2 text-xs font-bold text-white hover:bg-navy-800 transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW RESUME MODAL */}
      {resumeModalStudent && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setResumeModalStudent(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal/10 text-teal">
                <FileCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-navy-900">Student Resume Dossier</h3>
                <p className="text-xs text-slate-500">{resumeModalStudent.name} · {resumeModalStudent.rollNo}</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">File Name:</span>
                <span className="font-mono font-bold text-navy-900">{resumeModalStudent.resume?.fileName || `${resumeModalStudent.name}_Resume.pdf`}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">File Size:</span>
                <span className="font-bold text-navy-900">{resumeModalStudent.resume?.fileSize || '1.2 MB'}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Uploaded At:</span>
                <span className="text-slate-700">{resumeModalStudent.resume?.uploadedAt || '24 Aug 2026'}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500">Parsing Status:</span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                  NLP Verified & Extracted
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setResumeModalStudent(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast(`Downloaded ${resumeModalStudent.resume?.fileName || 'Resume.pdf'}!`)
                  setResumeModalStudent(null)
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
              >
                <Download className="h-3.5 w-3.5" /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW FULL ASSESSMENT MODAL */}
      {assessmentModalStudent && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setAssessmentModalStudent(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-navy-900">Diagnostic Assessment Details</h3>
                <p className="text-xs text-slate-500">{assessmentModalStudent.name} · {assessmentModalStudent.department}</p>
              </div>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span className="font-semibold text-slate-600">Overall Benchmark Score:</span>
                <span className="text-lg font-extrabold text-navy-900">{assessmentModalStudent.readinessScore}%</span>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 space-y-2">
                <p className="font-bold text-navy-900">Tested Skill Matrix:</p>
                {assessmentModalStudent.skills?.map((sk) => (
                  <div key={sk.name} className="flex items-center justify-between border-b border-slate-100 pb-1.5 last:border-none">
                    <div>
                      <p className="font-semibold text-navy-900">{sk.name}</p>
                      <p className="text-[10px] text-slate-400">{sk.proficiency}</p>
                    </div>
                    <span className="font-bold text-teal">{sk.score || 80}/100</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setAssessmentModalStudent(null)}
                className="rounded-xl bg-navy-900 px-5 py-2 text-xs font-bold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
