import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { industryNavItems } from '../../components/industry/industryNavItems.js'
import {
  loadSharedApplications,
  scheduleSharedApplicationInterview,
  updateSharedApplicationStatus,
} from '../../utils/sharedOpportunityStorage.js'

const statusFlow = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected']
const allowedTransitions = {
  Applied: ['Under Review', 'Shortlisted', 'Rejected'],
  'Under Review': ['Shortlisted', 'Rejected'],
  Shortlisted: ['Interview Scheduled', 'Rejected'],
  'Interview Scheduled': ['Selected', 'Rejected'],
  Selected: [],
  Rejected: [],
}

export default function IndustryApplicationsPage() {
  const [applications, setApplications] = useState(() => loadSharedApplications())
  const [selected, setSelected] = useState(null)
  const [schedule, setSchedule] = useState({
    date: '2026-09-15',
    time: '11:00',
    mode: 'Online',
    meetingLink: '',
    location: '',
    notes: '',
  })

  useEffect(() => {
    const sync = () => setApplications(loadSharedApplications())
    window.addEventListener('shared-applications-updated', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('shared-applications-updated', sync)
      window.removeEventListener('focus', sync)
    }
  }, [])

  const openSchedule = (app) => {
    setSelected(app)
    const existing = app.interview || {}
    setSchedule({
      date: existing.date || '2026-09-15',
      time: existing.time || '11:00',
      mode: existing.mode || 'Online',
      meetingLink: existing.meetingLink || '',
      location: existing.location || '',
      notes: existing.notes || '',
    })
  }

  const updateStatus = (id, status) => {
    const next = updateSharedApplicationStatus(id, status)
    setApplications(next)
  }

  const confirmSchedule = () => {
    if (!selected) return
    const interview = {
      date: schedule.date,
      time: schedule.time,
      mode: schedule.mode,
      meetingLink: schedule.meetingLink,
      location: schedule.location,
      notes: schedule.notes,
    }
    const next = scheduleSharedApplicationInterview(selected.id, interview)
    setApplications(next)
    setSelected(null)
  }

  const availableStatuses = (app) => [app.status, ...(allowedTransitions[app.status] || [])]

  return (
    <DashboardLayout roleLabel="Industry / Recruiter" navItems={industryNavItems}>
      <section className="flex items-end justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
            Applications
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
            Applications
          </h1>
        </div>
      </section>

      <section className="mt-6 grid gap-4">
        {applications.map((app) => (
          <article key={app.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-navy-900">{app.studentName}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700">{app.opportunityTitle}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                  <span>Applied: {app.appliedAt || app.appliedDate}</span>
                  <span>Skills: {(app.requiredSkills || []).slice(0, 3).join(', ')}</span>
                  <span>Match: {app.match ?? 82}%</span>
                  <span>Readiness: {app.readiness ?? 82}%</span>
                  <span>Status: {app.status}</span>
                </div>
                {app.interview && app.status === 'Interview Scheduled' && (
                  <div className="mt-2 rounded-xl border border-sky-100 bg-sky-50 px-3 py-2 text-[11px] text-sky-900">
                    Interview: {app.interview.date} {app.interview.time} · {app.interview.mode} · {app.interview.meetingLink || app.interview.location || 'No details'}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <select value={app.status} onChange={(e) => {
                  const nextStatus = e.target.value
                  if (nextStatus === 'Interview Scheduled') {
                    openSchedule(app)
                    return
                  }
                  if (availableStatuses(app).includes(nextStatus)) {
                    updateStatus(app.id, nextStatus)
                  }
                }} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
                  {availableStatuses(app).map((status) => <option key={status}>{status}</option>)}
                </select>
                <button type="button" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50">View Candidate</button>
                <button type="button" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50" onClick={() => updateStatus(app.id, 'Rejected')}>Reject</button>
                <button type="button" className="rounded-xl bg-navy-900 px-3 py-2 text-xs font-bold text-white hover:bg-navy-800" onClick={() => openSchedule(app)}>Schedule Interview</button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {selected && (
        <section className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-navy-900">Schedule Interview</h2>
              <button type="button" onClick={() => setSelected(null)} className="text-slate-500">×</button>
            </div>
            <div className="mt-4 grid gap-3">
              <input type="date" value={schedule.date} onChange={(e) => setSchedule({ ...schedule, date: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input type="time" value={schedule.time} onChange={(e) => setSchedule({ ...schedule, time: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <select value={schedule.mode} onChange={(e) => setSchedule({ ...schedule, mode: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2">
                <option>Online</option>
                <option>Offline</option>
              </select>
              <input placeholder="Meeting / link" value={schedule.meetingLink} onChange={(e) => setSchedule({ ...schedule, meetingLink: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <input placeholder="Location" value={schedule.location} onChange={(e) => setSchedule({ ...schedule, location: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
              <textarea placeholder="Notes" value={schedule.notes} onChange={(e) => setSchedule({ ...schedule, notes: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 min-h-24" />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">Cancel</button>
              <button type="button" onClick={confirmSchedule} className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white">Confirm</button>
            </div>
          </div>
        </section>
      )}
    </DashboardLayout>
  )
}
