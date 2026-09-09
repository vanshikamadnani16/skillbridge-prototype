import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { industryNavItems } from '../../components/industry/industryNavItems.js'

export default function IndustrySettingsPage() {
  return (
    <DashboardLayout roleLabel="Industry / Recruiter" navItems={industryNavItems}>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
          Settings
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
          Recruiter Settings
        </h1>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-bold text-slate-500">Notification Preferences</p>
            <p className="mt-2 text-sm text-navy-900 font-bold">Application alerts enabled</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-bold text-slate-500">Default Workflow</p>
            <p className="mt-2 text-sm text-navy-900 font-bold">Screening → Shortlist → Interview</p>
          </div>
        </div>
      </section>
    </DashboardLayout>
  )
}
