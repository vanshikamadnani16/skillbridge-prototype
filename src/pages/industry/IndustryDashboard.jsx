import { useMemo } from 'react'
import {
  BarChart3,
  Briefcase,
  Building2,
  ClipboardCheck,
  FileText,
  Handshake,
  Search,
  Users,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { industryNavItems } from '../../components/industry/industryNavItems.js'
import { industryActivity } from '../../data/industryData.js'
import { loadSharedApplications, loadSharedOpportunities } from '../../utils/sharedOpportunityStorage.js'

export default function IndustryDashboardPage() {
  const applications = loadSharedApplications()
  const opportunities = loadSharedOpportunities()
  const stats = useMemo(
    () => [
      { label: 'Active Opportunities', value: opportunities.filter((op) => op.status === 'Active').length, icon: Briefcase },
      { label: 'Total Applicants', value: applications.length, icon: Users },
      { label: 'Shortlisted Candidates', value: applications.filter((app) => app.status === 'Shortlisted').length, icon: ClipboardCheck },
      { label: 'Active Collaborations', value: 8, icon: Handshake },
    ],
    [applications, opportunities]
  )

  return (
    <DashboardLayout roleLabel="Industry / Recruiter" navItems={industryNavItems}>
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
            <BarChart3 className="h-3.5 w-3.5" />
            Industry Intelligence
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Industry / Recruiter Dashboard
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Nexora Labs · Hiring, collaboration, and talent discovery workspace
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800">
            <span className="inline-flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Post Opportunity
            </span>
          </button>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-navy-900">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy-900">{item.value}</p>
            </div>
          )
        })}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-navy-900">Recent Activity</h2>
              <p className="text-xs text-slate-500">Latest recruiter activity</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {industryActivity.map((activity, index) => (
              <div key={activity} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-accent" />
                <span className="text-xs font-medium text-slate-700">{activity}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
              <Search className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-navy-900">Priority Actions</h2>
              <p className="text-xs text-slate-500">This week</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="font-bold text-navy-900">Recruitment Pipeline</span>
              <p className="text-xs text-slate-600 mt-1">Review 18 new applications across 3 active posting tracks.</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="font-bold text-navy-900">Collaboration Requests</span>
              <p className="text-xs text-slate-600 mt-1">2 faculty mentorship requests are ready for response.</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="font-bold text-navy-900">Skill Demand</span>
              <p className="text-xs text-slate-600 mt-1">Python and SQL remain highest-demand skills.</p>
            </div>
          </div>
        </section>
      </section>
    </DashboardLayout>
  )
}
