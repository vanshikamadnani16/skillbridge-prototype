import { Briefcase, Building2, FolderKanban, Handshake, Users } from 'lucide-react'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import StatCard from '../components/dashboard/StatCard.jsx'
import { collegeDashboard as data } from '../data/collegeDashboard.js'

const navItems = [
  { href: '#overview', label: 'Overview', active: true },
  { href: '#students', label: 'Students' },
  { href: '#collaborations', label: 'Collaborations' },
  { href: '#requests', label: 'Industry requests' },
]

export default function CollegeDashboard() {
  return (
    <DashboardLayout roleLabel="College / Academia" navItems={navItems}>
      <section id="overview" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
            Welcome, College
          </h1>
          <p className="mt-1 text-slate-600">{data.name}</p>
          <p className="text-sm text-slate-500">{data.city}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <a
            href="#students"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Users className="h-4 w-4" />
            Manage Students
          </a>
          <a
            href="#collaborations"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-light"
          >
            <Handshake className="h-4 w-4" />
            Industry Collaborations
          </a>
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Registered students" value={data.registeredStudents.toLocaleString('en-IN')} />
        <StatCard icon={Building2} label="Active industry collaborations" value={String(data.activeCollaborations)} />
        <StatCard icon={Briefcase} label="Available internships" value={String(data.availableInternships)} />
        <StatCard icon={FolderKanban} label="Ongoing projects" value={String(data.ongoingProjects)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section id="students" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Registered students</h2>
          <p className="mt-1 text-sm text-slate-500">Snapshot by academic year</p>
          <ul className="mt-4 space-y-3">
            {data.studentsByYear.map((row) => (
              <li key={row.year} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="text-sm font-medium text-navy-900">{row.year}</span>
                <span className="text-sm font-bold text-navy-900">{row.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="collaborations" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Industry collaborations</h2>
          <ul className="mt-4 space-y-3">
            {data.collaborations.map((item) => (
              <li key={item.partner} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-navy-900">{item.partner}</p>
                    <p className="mt-1 text-sm text-slate-600">{item.focus}</p>
                  </div>
                  <span className="rounded-full bg-teal/10 px-2.5 py-1 text-xs font-semibold text-teal">
                    {item.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Available internships</h2>
          <ul className="mt-4 space-y-3">
            {data.internships.map((item) => (
              <li key={item.role} className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                <div>
                  <p className="font-semibold text-navy-900">{item.role}</p>
                  <p className="text-sm text-slate-600">{item.company}</p>
                </div>
                <p className="text-sm font-semibold text-slate-500">{item.seats} seats</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Ongoing projects</h2>
          <ul className="mt-4 space-y-3">
            {data.projects.map((item) => (
              <li key={item.title} className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold text-navy-900">{item.title}</p>
                <p className="mt-1 text-sm text-slate-600">{item.industry}</p>
                <p className="mt-1 text-xs text-slate-500">{item.students} students enrolled</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section id="requests" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-navy-900">Recent industry requests</h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {data.requests.map((item) => (
            <li key={item.from} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-navy-900">{item.from}</p>
                  <p className="mt-1 text-sm text-slate-600">{item.need}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-500">{item.time}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </DashboardLayout>
  )
}
