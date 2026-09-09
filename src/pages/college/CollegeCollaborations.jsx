import { useEffect, useState } from 'react'
import {
  Check,
  CheckCircle2,
  Eye,
  Handshake,
  Plus,
  Sparkles,
  X,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { collegeNavItems } from '../../components/college/collegeNavItems.js'
import {
  addCollaboration,
  loadCollaborations,
  updateCollaborationStatus,
} from '../../utils/collegeCollaborationsStorage.js'

export default function CollegeCollaborations() {
  const [collaborations, setCollaborations] = useState(() => loadCollaborations())
  const [activeTab, setActiveTab] = useState('All') // 'All' | 'In Progress' | 'Pending Review' | 'Completed'
  const [selectedCollab, setSelectedCollab] = useState(null)
  const [showNewModal, setShowNewModal] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // New proposal form state
  const [newCompany, setNewCompany] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newDomain, setNewDomain] = useState('Artificial Intelligence')
  const [newMentor, setNewMentor] = useState('')
  const [newDept, setNewDept] = useState('CSE')
  const [newStudents, setNewStudents] = useState(6)
  const [newBudget, setNewBudget] = useState('₹10.0 Lakhs')

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e?.detail) setCollaborations(e.detail)
      else setCollaborations(loadCollaborations())
    }
    window.addEventListener('college-collaborations-updated', handleUpdate)
    return () => window.removeEventListener('college-collaborations-updated', handleUpdate)
  }, [])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const handleApprove = (id, title) => {
    const updated = updateCollaborationStatus(id, 'Active')
    setCollaborations(updated)
    showToast(`Collaboration "${title}" approved & activated!`)
    if (selectedCollab && selectedCollab.id === id) {
      setSelectedCollab({ ...selectedCollab, status: 'Active' })
    }
  }

  const handleReject = (id, title) => {
    const updated = updateCollaborationStatus(id, 'Rejected')
    setCollaborations(updated)
    showToast(`Collaboration request "${title}" declined.`)
    if (selectedCollab && selectedCollab.id === id) {
      setSelectedCollab(null)
    }
  }

  const handleCreateProposal = (e) => {
    e.preventDefault()
    if (!newCompany || !newTitle || !newMentor) {
      alert('Please fill out company name, project title, and faculty mentor.')
      return
    }

    const item = {
      company: newCompany,
      projectTitle: newTitle,
      domain: newDomain,
      facultyMentor: newMentor,
      department: newDept,
      studentsCount: Number(newStudents) || 6,
      grantBudget: newBudget || '₹8.0 Lakhs',
      startDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      endDate: '31 Dec 2027',
      description: 'Institutional collaborative innovation project linking faculty researchers with enterprise engineers.',
      deliverables: ['Joint Research Prototype', 'Student Internship Cohort', 'IP & Patent Filing'],
    }

    const updated = addCollaboration(item)
    setCollaborations(updated)
    setShowNewModal(false)
    setNewCompany('')
    setNewTitle('')
    setNewMentor('')
    showToast('Collaboration proposal submitted successfully!')
  }

  const filteredList = collaborations.filter((item) => {
    if (activeTab === 'All') return true
    if (activeTab === 'In Progress') return item.status === 'In Progress' || item.status === 'Active'
    if (activeTab === 'Pending Review') return item.status === 'Pending Review' || item.status === 'Pending'
    if (activeTab === 'Completed') return item.status === 'Completed'
    return true
  })

  const statusBadge = (status) => {
    switch (status) {
      case 'In Progress':
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'Pending Review':
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      case 'Completed':
        return 'bg-sky-50 text-sky-700 border-sky-200'
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200'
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
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <Handshake className="h-3.5 w-3.5" />
            Academia–Industry Ecosystem
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Industry Collaborations & Research Labs
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage joint research labs, funded student development projects, and corporate MoU partnerships.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white transition hover:bg-accent-light shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Propose Collaboration
          </button>
        </div>
      </section>

      {/* KPI Banner Cards */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Active Collaborations</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">
            {collaborations.filter((c) => c.status === 'In Progress' || c.status === 'Active').length}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Co-supervised with industry</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Pending Requests</p>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">
            {collaborations.filter((c) => c.status === 'Pending Review' || c.status === 'Pending').length}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Awaiting college approval</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Students Engaged</p>
          <p className="mt-2 text-2xl font-extrabold text-teal">
            {collaborations.reduce((acc, curr) => acc + (curr.studentsCount || 0), 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Mentored across all projects</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Industry Grants</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">₹56.0 Lakhs</p>
          <p className="mt-1 text-[11px] text-emerald-600 font-semibold">100% committed funding</p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="mt-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {['All', 'In Progress', 'Pending Review', 'Completed'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === tab
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab} (
            {tab === 'All'
              ? collaborations.length
              : collaborations.filter((c) =>
                  tab === 'In Progress'
                    ? c.status === 'In Progress' || c.status === 'Active'
                    : tab === 'Pending Review'
                    ? c.status === 'Pending Review' || c.status === 'Pending'
                    : c.status === 'Completed'
                ).length}
            )
          </button>
        ))}
      </section>

      {/* Collaborations Card List */}
      <section className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredList.map((collab) => (
          <div
            key={collab.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-navy-900">
                    {collab.company}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-navy-900 line-clamp-2">
                    {collab.projectTitle}
                  </h3>
                </div>

                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${statusBadge(collab.status)}`}>
                  {collab.status}
                </span>
              </div>

              {/* Domain & Faculty */}
              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <p>
                  <span className="text-slate-400">Domain:</span> <strong className="text-navy-900">{collab.domain}</strong>
                </p>
                <p>
                  <span className="text-slate-400">Faculty Mentor:</span> <strong className="text-navy-900">{collab.facultyMentor}</strong> ({collab.department})
                </p>
                <p>
                  <span className="text-slate-400">Students Involved:</span> <strong className="text-teal">{collab.studentsCount} Students</strong>
                </p>
                <p>
                  <span className="text-slate-400">Grant Budget:</span> <strong className="text-navy-900">{collab.grantBudget}</strong>
                </p>
              </div>

              {/* Progress Bar (if in progress) */}
              {(collab.status === 'In Progress' || collab.status === 'Active') && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Project Progress</span>
                    <span className="font-bold text-navy-900">{collab.progressPercent || 50}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal to-accent"
                      style={{ width: `${collab.progressPercent || 50}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="mt-5 border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedCollab(collab)}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-navy-900"
              >
                <Eye className="h-3.5 w-3.5 text-accent" /> View Charter
              </button>

              {(collab.status === 'Pending Review' || collab.status === 'Pending') && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleReject(collab.id, collab.projectTitle)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprove(collab.id, collab.projectTitle)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-2xs"
                  >
                    Approve
                  </button>
                </div>
              )}

              {(collab.status === 'In Progress' || collab.status === 'Active') && (
                <span className="text-[11px] font-semibold text-teal flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Milestone tracking active
                </span>
              )}

              {collab.status === 'Completed' && (
                <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Completed & Archived
                </span>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* DETAIL MODAL */}
      {selectedCollab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedCollab(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-navy-900">
                  {selectedCollab.company}
                </span>
                <h2 className="mt-2 text-xl font-extrabold text-navy-900">{selectedCollab.projectTitle}</h2>
                <p className="text-xs text-slate-500 font-medium mt-1">Domain: {selectedCollab.domain}</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs font-bold shrink-0 ${statusBadge(selectedCollab.status)}`}>
                {selectedCollab.status}
              </span>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-xs space-y-2 text-slate-700">
              <p className="font-semibold text-navy-900">Project Scope & Summary:</p>
              <p className="leading-relaxed">{selectedCollab.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200">
                <div>
                  <span className="text-slate-400">Faculty Mentor:</span>
                  <p className="font-bold text-navy-900">{selectedCollab.facultyMentor}</p>
                </div>
                <div>
                  <span className="text-slate-400">Students:</span>
                  <p className="font-bold text-teal">{selectedCollab.studentsCount} Students</p>
                </div>
                <div>
                  <span className="text-slate-400">Grant Budget:</span>
                  <p className="font-bold text-navy-900">{selectedCollab.grantBudget}</p>
                </div>
                <div>
                  <span className="text-slate-400">Timeline:</span>
                  <p className="font-bold text-navy-900">{selectedCollab.startDate} - {selectedCollab.endDate}</p>
                </div>
              </div>
            </div>

            {/* Key Deliverables */}
            <div className="mt-5">
              <h4 className="font-bold text-navy-900 text-xs uppercase tracking-wider text-slate-400">
                Contractual Deliverables & Milestones
              </h4>
              <ul className="mt-2 space-y-2">
                {selectedCollab.deliverables?.map((deliv, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-xl p-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal shrink-0" />
                    <span>{deliv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action buttons */}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
              {(selectedCollab.status === 'Pending Review' || selectedCollab.status === 'Pending') ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleReject(selectedCollab.id, selectedCollab.projectTitle)}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    Decline Request
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprove(selectedCollab.id, selectedCollab.projectTitle)}
                    className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
                  >
                    Approve & Sign Agreement
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedCollab(null)}
                  className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PROPOSE NEW COLLABORATION MODAL */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-extrabold text-navy-900">Propose New Industry Collaboration</h2>
            <p className="text-xs text-slate-500 mt-1">Draft a new joint project or research lab proposal</p>

            <form onSubmit={handleCreateProposal} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-navy-900">Industry Partner / Company</label>
                <input
                  type="text"
                  placeholder="e.g. Cisco Systems, Intel, Siemens..."
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900">Project / Lab Title</label>
                <input
                  type="text"
                  placeholder="e.g. Cybersecurity Threat Intelligence Sandbox"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-navy-900">Domain Area</label>
                  <select
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  >
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                    <option value="IoT & Embedded Systems">IoT & Embedded Systems</option>
                    <option value="Clean Energy & EV">Clean Energy & EV</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy-900">Host Department</label>
                  <select
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  >
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="ECE">ECE</option>
                    <option value="EE">EE</option>
                    <option value="ME">ME</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-navy-900">Faculty Mentor / PI</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Dinesh Gopalani"
                    value={newMentor}
                    onChange={(e) => setNewMentor(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy-900">Students Required</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={newStudents}
                    onChange={(e) => setNewStudents(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900">Proposed Grant / Budget</label>
                <input
                  type="text"
                  placeholder="e.g. ₹10.0 Lakhs"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent px-5 py-2 text-xs font-bold text-white hover:bg-accent-light shadow-sm"
                >
                  Submit Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
