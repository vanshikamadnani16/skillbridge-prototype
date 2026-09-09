import { useMemo, useState } from 'react'
import {
  Bell,
  Briefcase,
  ChevronRight,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { collegeNavItems } from '../../components/college/collegeNavItems.js'
import { loadSharedOpportunities, shareOpportunityWithStudents } from '../../utils/sharedOpportunityStorage.js'

export default function CollegeOpportunities() {
  const [opportunities, setOpportunities] = useState(() => loadSharedOpportunities())
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedOpp, setSelectedOpp] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const handleShareWithStudents = (opportunityId) => {
    const updated = shareOpportunityWithStudents(opportunityId)
    setOpportunities(updated)
    showToast('Shared with Students')
  }

  // Filter opportunities
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((item) => {
      const matchSearch =
        searchTerm === '' ||
        item.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.requiredSkills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchType = selectedType === 'All' || item.type === selectedType
      const matchStatus = selectedStatus === 'All' || item.status === selectedStatus

      return matchSearch && matchType && matchStatus
    })
  }, [opportunities, searchTerm, selectedType, selectedStatus])

  const statusBadge = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'Reviewing':
        return 'bg-sky-50 text-sky-700 border-sky-200'
      case 'Closed':
        return 'bg-slate-100 text-slate-600 border-slate-200'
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
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal/10 px-3 py-1 text-xs font-bold text-teal">
            <Briefcase className="h-3.5 w-3.5" />
            Corporate Hiring Pipeline
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Industry Opportunities & Drives
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor active internships, campus hiring drives, student applicant pools, and candidate screening.
          </p>
        </div>

        <button
          type="button"
          onClick={() => showToast('Eligible students notified about active opportunities!')}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white transition hover:bg-accent-light shadow-sm"
        >
          <Bell className="h-4 w-4" />
          Broadcast to Eligible Students
        </button>
      </section>

      {/* Top Metrics Cards */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Live Postings</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{opportunities.length}</p>
          <p className="mt-1 text-[11px] text-slate-400">Across 6 partner companies</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Student Applications</p>
          <p className="mt-2 text-2xl font-extrabold text-teal">
            {opportunities.reduce((acc, curr) => acc + curr.applicantsCount, 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Avg 55 applications per role</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Candidates Shortlisted</p>
          <p className="mt-2 text-2xl font-extrabold text-accent">
            {opportunities.reduce((acc, curr) => acc + curr.shortlistedCount, 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Across active screening rounds</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Avg Internship Stipend</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">₹45,000 / mo</p>
          <p className="mt-1 text-[11px] text-emerald-600 font-semibold">+15% over last season</p>
        </div>
      </section>

      {/* Filter and Search Controls */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by role, company, or required skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-hidden"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-hidden"
            >
              <option value="All">All Opportunity Types</option>
              <option value="Internship">Internship</option>
              <option value="Full-time">Full-time Placement</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-hidden"
            >
              <option value="All">All Drive Statuses</option>
              <option value="Active">Active / Accepting Applications</option>
              <option value="Reviewing">Reviewing / Shortlisting</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </section>

      {/* Opportunities Grid / Cards */}
      <section className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredOpportunities.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedOpp(item)}
            className="group flex flex-col justify-between cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-extrabold text-white text-xs">
                    {item.logo || (item.company || 'NA').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-500">{item.company}</span>
                    <h3 className="font-bold text-navy-900 text-base group-hover:text-accent transition line-clamp-1">
                      {item.role || item.title}
                    </h3>
                  </div>
                </div>

                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold shrink-0 ${statusBadge(item.status)}`}>
                  {item.sharedWithStudents ? 'Shared with Students' : item.status}
                </span>
              </div>

              {/* Meta details */}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-navy-900">
                  {item.type}
                </span>
                <span className="font-bold text-teal">{item.stipendOrSalary || item.stipend}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500">{item.location}</span>
              </div>

              {/* Required Skills */}
              <div className="mt-4">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Required Skills</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {item.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-5 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    <strong className="font-bold text-navy-900">{item.applicantsCount}</strong> college applicants
                  </span>
                </div>

                <span className="font-semibold text-accent inline-flex items-center gap-0.5">
                  <button type="button" onClick={(e) => { e.stopPropagation(); handleShareWithStudents(item.id) }} className="rounded-lg border border-accent px-2 py-1 text-[11px] font-bold text-accent hover:bg-accent hover:text-white">
                    {item.sharedWithStudents ? 'Shared with Students' : 'Share with Students'}
                  </button>
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* OPPORTUNITY DETAIL MODAL */}
      {selectedOpp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedOpp(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-lg font-bold text-white shadow-sm">
                {selectedOpp.logo || selectedOpp.company.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{selectedOpp.company}</p>
                <h2 className="text-xl font-extrabold text-navy-900">{selectedOpp.role}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                    {selectedOpp.type}
                  </span>
                  <span className="font-bold text-teal">{selectedOpp.stipend}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 font-bold ${statusBadge(selectedOpp.status)}`}>
                    {selectedOpp.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Role Details */}
            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-xs text-slate-700 space-y-2">
              <p className="font-semibold text-navy-900">Role Overview:</p>
              <p className="leading-relaxed">{selectedOpp.description}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
                <div>
                  <span className="text-slate-400">Location:</span> <strong className="text-navy-900">{selectedOpp.location}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Application Deadline:</span> <strong className="text-navy-900">{selectedOpp.deadline}</strong>
                </div>
              </div>
            </div>

            {/* Required Skills & Eligibility */}
            <div className="mt-5">
              <h4 className="font-bold text-navy-900 text-xs uppercase tracking-wider text-slate-400">
                Required Technical Capabilities
              </h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedOpp.requiredSkills.map((s) => (
                  <span key={s} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-navy-900">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Applicants from this College */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-navy-900 text-sm">
                  Applicants from MNIT Jaipur ({selectedOpp.applicantsCount} Total)
                </h4>
                <span className="text-xs font-bold text-accent">{selectedOpp.shortlistedCount} Shortlisted</span>
              </div>

              <div className="mt-3 space-y-2.5 max-h-48 overflow-y-auto">
                {selectedOpp.applicants && selectedOpp.applicants.length > 0 ? (
                  selectedOpp.applicants.map((app) => (
                    <div key={app.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs">
                      <div>
                        <p className="font-bold text-navy-900">{app.name}</p>
                        <p className="text-slate-400">{app.branch} · {app.year}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-md bg-teal/10 px-2 py-0.5 font-bold text-teal">
                          {app.readiness} Readiness
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                          {app.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic py-2">Full roster available in export.</p>
                )}
              </div>
            </div>

            {/* Footer actions */}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  showToast(`Eligible student list for ${selectedOpp.role} exported!`)
                  setSelectedOpp(null)
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                Export Applicant Resumes
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast(`Drive reminder sent to ${selectedOpp.applicantsCount} applicants!`)
                  setSelectedOpp(null)
                }}
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-light"
              >
                Send Drive Notification
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
