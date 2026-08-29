import { Briefcase, ClipboardList, Search, Send, Users } from 'lucide-react'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import StatCard from '../components/dashboard/StatCard.jsx'
import { industryDashboard as data } from '../data/industryDashboard.js'

const navItems = [
  { href: '#overview', label: 'Overview', active: true },
  { href: '#postings', label: 'Internship postings' },
  { href: '#applications', label: 'Applications' },
  { href: '#students', label: 'Find students' },
]

export default function IndustryDashboard() {
  return (
    <DashboardLayout roleLabel="Industry Recruiter" navItems={navItems}>
      <section id="overview" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
            Welcome, Industry Recruiter
          </h1>
          <p className="mt-1 text-slate-600">
            {data.name} · {data.roleTitle}
          </p>
          <p className="text-sm text-slate-500">{data.company}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Send className="h-4 w-4" />
            Post Internship
          </button>
          <a
            href="#students"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-light"
          >
            <Search className="h-4 w-4" />
            Find Students
          </a>
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Briefcase} label="Active internship postings" value={String(data.activePostings)} />
        <StatCard icon={ClipboardList} label="Project requirements" value={String(data.projectRequirements)} />
        <StatCard icon={Users} label="Student applications" value={String(data.studentApplications)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section id="postings" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Active internship postings</h2>
          <ul className="mt-4 space-y-3">
            {data.postings.map((item) => (
              <li key={item.title} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-navy-900">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{item.campus}</p>
                  </div>
                  <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-500">{item.applicants} applicants</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Project requirements</h2>
          <ul className="mt-4 space-y-3">
            {data.projects.map((item) => (
              <li key={item.title} className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold text-navy-900">{item.title}</p>
                <p className="mt-1 text-sm text-slate-600">{item.skills}</p>
                <p className="mt-1 text-xs text-slate-500">{item.seats} seats needed</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section id="applications" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-navy-900">Student applications</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="pb-3 pr-4 font-semibold">Student</th>
                <th className="pb-3 pr-4 font-semibold">College</th>
                <th className="pb-3 pr-4 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Match</th>
              </tr>
            </thead>
            <tbody>
              {data.applications.map((item) => (
                <tr key={item.student} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 font-medium text-navy-900">{item.student}</td>
                  <td className="py-3 pr-4 text-slate-600">{item.college}</td>
                  <td className="py-3 pr-4 text-slate-600">{item.role}</td>
                  <td className="py-3 font-semibold text-teal">{item.match}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section id="students" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Recommended student profiles</h2>
          <ul className="mt-4 space-y-3">
            {data.recommendedStudents.map((item) => (
              <li key={item.name} className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold text-navy-900">{item.name}</p>
                <p className="mt-1 text-sm text-slate-600">{item.college}</p>
                <p className="mt-1 text-xs text-slate-500">{item.skills}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Recent collaboration requests</h2>
          <ul className="mt-4 space-y-3">
            {data.collaborationRequests.map((item) => (
              <li key={item.from} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-navy-900">{item.from}</p>
                    <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">{item.time}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardLayout>
  )
}
