import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { industryNavItems } from '../../components/industry/industryNavItems.js'
import { opportunityData } from '../../data/industryData.js'
import { skillDemandSummary } from '../../utils/industryMatching.js'
import { loadSharedApplications } from '../../utils/sharedOpportunityStorage.js'

export default function IndustryAnalyticsPage() {
  const applications = loadSharedApplications()
  const demand = skillDemandSummary(opportunityData)
  const totalApplicants = applications.length
  const shortlistingRate = Math.round((applications.filter((item) => item.status === 'Shortlisted').length / Math.max(applications.length, 1)) * 100)
  const selectionRate = Math.round((applications.filter((item) => item.status === 'Selected').length / Math.max(applications.length, 1)) * 100)

  return (
    <DashboardLayout roleLabel="Industry / Recruiter" navItems={industryNavItems}>
      <section>
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
          Analytics
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
          Industry Analytics
        </h1>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Applicants</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{totalApplicants}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Applications by Opportunity</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{opportunityData.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Shortlisting Rate</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{shortlistingRate}%</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Selection Rate</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{selectionRate}%</p>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Skills in Demand</h2>
          <div className="mt-4 space-y-4">
            {demand.slice(0, 7).map((item) => (
              <div key={item.skill}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-navy-900">{item.skill}</span>
                  <span className="text-slate-500">{item.count} opportunities</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(90, item.count * 12)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Most Common Student Skills</h2>
          <div className="mt-4">
            {['Python', 'SQL', 'React', 'Node.js', 'C++'].map((skill, index) => (
              <div key={skill} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm">
                <span className="font-semibold text-navy-900">{skill}</span>
                <span className="rounded-full bg-white px-2 py-1 text-[11px] font-bold text-slate-700">{8 - index} signals</span>
              </div>
            ))}
          </div>
        </section>
      </section>
    </DashboardLayout>
  )
}
