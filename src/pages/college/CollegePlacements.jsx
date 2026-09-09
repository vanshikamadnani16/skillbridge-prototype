import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Download,
  Eye,
  GraduationCap,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { collegeNavItems } from '../../components/college/collegeNavItems.js'
import {
  placementOverviewStats,
  placementRecords,
} from '../../data/collegePlacementsData.js'
import { loadCollegeStudents } from '../../utils/collegeStudentsStorage.js'

export default function CollegePlacements() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDept, setSelectedDept] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const [students, setStudents] = useState(() => loadCollegeStudents())

  useEffect(() => {
    const sync = () => setStudents(loadCollegeStudents())
    window.addEventListener('college-students-updated', sync)
    window.addEventListener('shared-applications-updated', sync)
    window.addEventListener('focus', sync)

    return () => {
      window.removeEventListener('college-students-updated', sync)
      window.removeEventListener('shared-applications-updated', sync)
      window.removeEventListener('focus', sync)
    }
  }, [])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const livePlacementRecords = useMemo(() => {
    return students
      .filter((student) => Boolean(student.placementStatus))
      .map((student) => ({
        id: student.id,
        studentName: student.name,
        rollNo: student.rollNo,
        department: student.department,
        company: student.placedCompany || student.interviewCompany || 'Nexora Labs',
        role: student.placedRole || student.assessment?.targetRole || 'Opportunity',
        package: student.placedPackage || 'Offer',
        status: student.placementStatus || 'Looking for Placement',
        driveDate: student.placementDate || '—',
        offerLetterStatus: student.offerLetterStatus || 'Verified',
      }))
  }, [students])

  // Filter placement records from the shared college student model.
  const filteredRecords = useMemo(() => {
    const candidateRecords = [...livePlacementRecords]
    const fallbackRecords = placementRecords.filter((rec) => {
      return !candidateRecords.some((live) => live.studentName === rec.studentName && live.company === rec.company)
    })

    return [...candidateRecords, ...fallbackRecords].filter((rec) => {
      const matchSearch =
        searchTerm === '' ||
        rec.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.rollNo.toLowerCase().includes(searchTerm.toLowerCase())

      const matchDept = selectedDept === 'All' || rec.department === selectedDept
      const matchStatus = selectedStatus === 'All' || rec.status === selectedStatus

      return matchSearch && matchDept && matchStatus
    })
  }, [searchTerm, selectedDept, selectedStatus, livePlacementRecords])

  const statusBadge = (status) => {
    switch (status) {
      case 'Placed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'Offer Extended':
        return 'bg-sky-50 text-sky-700 border-sky-200'
      case 'Shortlisted':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      case 'Interviewing':
        return 'bg-purple-50 text-purple-700 border-purple-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  return (
    <DashboardLayout roleLabel="College / Academia" navItems={collegeNavItems}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-fade-up">
          <Sparkles className="h-4 w-4 text-accent" />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <GraduationCap className="h-3.5 w-3.5" />
            Institutional Outcomes 2026
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Placement Management & Offer Verification
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track student employment offers, corporate salary distribution, recruitment drive schedules, and offer letters.
          </p>
        </div>

        <button
          type="button"
          onClick={() => showToast('Placement master data exported as Excel!')}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-800 shadow-sm"
        >
          <Download className="h-4 w-4 text-accent" />
          Export Placement Ledger
        </button>
      </section>

      {/* Overview Statistics Cards */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Eligible</p>
          <p className="mt-1.5 text-2xl font-extrabold text-navy-900">{placementOverviewStats.totalStudents}</p>
          <p className="text-[10px] text-slate-400">Final & pre-final</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-emerald-700">Placed Students</p>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-600">{placementOverviewStats.studentsPlaced}</p>
          <p className="text-[10px] text-emerald-700 font-bold">{placementOverviewStats.placementRate}% conversion</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-sky-700">Shortlisted</p>
          <p className="mt-1.5 text-2xl font-extrabold text-sky-600">{placementOverviewStats.studentsShortlisted}</p>
          <p className="text-[10px] text-slate-400">In interview rounds</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-amber-700">Actively Seeking</p>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-600">{placementOverviewStats.studentsSeeking}</p>
          <p className="text-[10px] text-slate-400">Upcoming drives</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Average CTC</p>
          <p className="mt-1.5 text-2xl font-extrabold text-navy-900">{placementOverviewStats.averagePackage}</p>
          <p className="text-[10px] text-teal font-semibold">Median: {placementOverviewStats.medianPackage}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Highest CTC</p>
          <p className="mt-1.5 text-2xl font-extrabold text-accent">{placementOverviewStats.highestPackage}</p>
          <p className="text-[10px] text-slate-400">Google India Offer</p>
        </div>
      </section>

      {/* Filters and Search Bar */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student, company, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-hidden"
            />
          </div>

          {/* Department */}
          <div>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-hidden"
            >
              <option value="All">All Departments</option>
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="EE">EE</option>
              <option value="ME">ME</option>
            </select>
          </div>

          {/* Placement Status */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-hidden"
            >
              <option value="All">All Drive Statuses</option>
              <option value="Placed">Placed (Offer Verified)</option>
              <option value="Offer Extended">Offer Extended (Pending)</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interviewing">Interviewing</option>
            </select>
          </div>
        </div>
      </section>

      {/* Placement Records Table */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Student & Dept</th>
                <th className="px-4 py-3.5">Recruiting Company</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Package / CTC</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Drive Date</th>
                <th className="px-5 py-3.5 text-right">Offer Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-5 py-4">
                    <p className="font-bold text-navy-900">{rec.studentName}</p>
                    <p className="text-xs text-slate-400">{rec.rollNo} · {rec.department}</p>
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="font-semibold text-navy-900">{rec.company}</span>
                  </td>

                  <td className="px-4 py-4">
                    <span className="text-xs font-medium text-slate-700">{rec.role}</span>
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="font-extrabold text-navy-900">{rec.package}</span>
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadge(rec.status)}`}>
                      {rec.status}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-xs text-slate-500 whitespace-nowrap">
                    {rec.driveDate}
                  </td>

                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(rec)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5 text-accent" />
                      Verify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* OFFER VERIFICATION MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedRecord(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Placement Record</span>
                <h3 className="text-lg font-extrabold text-navy-900">{selectedRecord.studentName}</h3>
                <p className="text-xs text-slate-500">{selectedRecord.rollNo} · {selectedRecord.department}</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-xs space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Recruiting Company:</span>
                <span className="font-bold text-navy-900 text-sm">{selectedRecord.company}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Job Designation:</span>
                <span className="font-bold text-navy-900">{selectedRecord.role}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Annual CTC / Compensation:</span>
                <span className="font-extrabold text-teal text-sm">{selectedRecord.package}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Placement Status:</span>
                <span className={`rounded-full border px-2.5 py-0.5 font-bold ${statusBadge(selectedRecord.status)}`}>
                  {selectedRecord.status}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500">Verification Status:</span>
                <span className="font-bold text-navy-900">{selectedRecord.offerLetterStatus}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  showToast(`Offer letter for ${selectedRecord.studentName} downloaded!`)
                  setSelectedRecord(null)
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                Download Letter PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast(`Offer status verified & locked for ${selectedRecord.studentName}!`)
                  setSelectedRecord(null)
                }}
                className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white hover:bg-accent-light"
              >
                Confirm Verification
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
