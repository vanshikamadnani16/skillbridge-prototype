import { useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { industryNavItems } from '../../components/industry/industryNavItems.js'
import { industryCompanyProfile } from '../../data/industryData.js'

export default function IndustryProfilePage() {
  const [profile, setProfile] = useState(industryCompanyProfile)
  const [saved, setSaved] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setProfile((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <DashboardLayout roleLabel="Industry / Recruiter" navItems={industryNavItems}>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
              Company Profile
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
              Company Profile
            </h1>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800"
          >
            Save Changes
          </button>
        </div>

        {saved && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
            Company profile saved successfully.
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-600">
            Company Name
            <input name="companyName" value={profile.companyName} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Industry
            <input name="industry" value={profile.industry} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="sm:col-span-2 text-xs font-bold text-slate-600">
            Company Description
            <textarea name="companyDescription" value={profile.companyDescription} onChange={handleChange} className="mt-1 min-h-28 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Location
            <input name="location" value={profile.location} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Website
            <input name="website" value={profile.website} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Company Size
            <input name="companySize" value={profile.companySize} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Founded Year
            <input name="foundedYear" value={profile.foundedYear} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Contact Person
            <input name="contactPerson" value={profile.contactPerson} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Contact Email
            <input name="contactEmail" value={profile.contactEmail} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
          <label className="sm:col-span-2 text-xs font-bold text-slate-600">
            Technologies Used
            <input name="technologiesUsed" value={profile.technologiesUsed} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
          </label>
        </div>
      </section>
    </DashboardLayout>
  )
}
