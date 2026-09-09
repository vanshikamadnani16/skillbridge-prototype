import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { industryNavItems } from '../../components/industry/industryNavItems.js'
import { addCollaboration, loadCollaborations } from '../../utils/collegeCollaborationsStorage.js'

export default function IndustryCollaborationsPage() {
  const [collaborations, setCollaborations] = useState(() => loadCollaborations())
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState({
    college: 'ABC Institute',
    projectTitle: '',
    collaborationType: 'Research & Internship',
    domain: 'Artificial Intelligence & Data Science',
    problemStatement: '',
    requiredSkills: 'Python, SQL',
    studentCount: '12',
    duration: '6 months',
    expectedOutcome: '',
    status: 'Pending',
  })

  useEffect(() => {
    const sync = () => setCollaborations(loadCollaborations())
    window.addEventListener('college-collaborations-updated', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('college-collaborations-updated', sync)
      window.removeEventListener('focus', sync)
    }
  }, [])

  const handleCreate = (event) => {
    event.preventDefault()
    const newCollab = {
      id: `collab-${Date.now()}`,
      company: 'Nexora Labs',
      collegeName: form.college,
      college: form.college,
      projectTitle: form.projectTitle,
      domain: form.domain,
      studentsCount: Number(form.studentCount),
      facultyMentor: 'Faculty Mentor',
      department: 'CSE',
      status: 'Pending',
      requiredSkills: form.requiredSkills.split(',').map((item) => item.trim()),
      skills: form.requiredSkills.split(',').map((item) => item.trim()),
      requiredSkill: form.requiredSkills,
      collaborationType: form.collaborationType,
      problemStatement: form.problemStatement,
      expectedStudentCount: Number(form.studentCount),
      duration: form.duration,
      expectedOutcome: form.expectedOutcome,
      expectation: form.expectedOutcome,
      number: Number(form.studentCount),
      grantBudget: '₹10.0 Lakhs',
      startDate: 'Proposed: ' + new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      endDate: 'Proposed: 31 Dec 2027',
      deliverables: [],
      description: form.problemStatement,
      progressPercent: 0,
    }

    const updated = addCollaboration(newCollab)
    setCollaborations(updated)
    setFormOpen(false)
  }

  return (
    <DashboardLayout roleLabel="Industry / Recruiter" navItems={industryNavItems}>
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
            Collaborations
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
            Industry Collaborations
          </h1>
        </div>
        <button type="button" onClick={() => setFormOpen(true)} className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800">
          + New Collaboration
        </button>
      </section>

      <section className="mt-6 grid gap-4">
        {collaborations.map((collab) => (
          <article key={collab.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-sky-50 px-2 py-1 text-[10px] font-bold text-sky-700">{collab.status}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700">{collab.department}</span>
                </div>
                <h2 className="mt-2 text-lg font-extrabold text-navy-900">{collab.projectTitle}</h2>
                <p className="text-xs text-slate-500">{collab.college} · {collab.domain}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs text-slate-600">
                <span className="font-bold">Students</span><span className="font-semibold text-navy-900">{collab.studentsCount}</span>
                <span className="font-bold">Skills</span><span className="font-semibold text-navy-900">{collab.requiredSkills?.join(', ') || collab.requiredSkills}</span>
                <span className="font-bold">Faculty</span><span className="font-semibold text-navy-900">{collab.facultyMentor}</span>
              </div>
            </div>
          </article>
        ))}
      </section>

      {formOpen && (
        <section className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-navy-900">Create Collaboration Request</h2>
              <button type="button" onClick={() => setFormOpen(false)} className="text-slate-500">×</button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 grid gap-3">
              <input required value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} placeholder="College" className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required value={form.projectTitle} onChange={(e) => setForm({ ...form, projectTitle: e.target.value })} placeholder="Project title" className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} placeholder="Domain" className="rounded-xl border border-slate-300 px-3 py-2" />
              <textarea required value={form.problemStatement} onChange={(e) => setForm({ ...form, problemStatement: e.target.value })} placeholder="Problem statement" className="min-h-24 rounded-xl border border-slate-300 px-3 py-2" />
              <input required value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} placeholder="Required skills" className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required type="number" min="1" value={form.studentCount} onChange={(e) => setForm({ ...form, studentCount: e.target.value })} placeholder="Expected student count" className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="Duration" className="rounded-xl border border-slate-300 px-3 py-2" />
              <input required value={form.expectedOutcome} onChange={(e) => setForm({ ...form, expectedOutcome: e.target.value })} placeholder="Expected outcome" className="rounded-xl border border-slate-300 px-3 py-2" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700">Cancel</button>
                <button type="submit" className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white">Submit Request</button>
              </div>
            </form>
          </div>
        </section>
      )}
    </DashboardLayout>
  )
}
