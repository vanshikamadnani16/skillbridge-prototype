import { useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { industryNavItems } from '../../components/industry/industryNavItems.js'
import { industryCompanyProfile } from '../../data/industryData.js'
import { loadSharedOpportunities, saveSharedOpportunities } from '../../utils/sharedOpportunityStorage.js'

const emptyForm = {
  title: '',
  type: 'Internship',
  domain: '',
  description: '',
  location: '',
  mode: 'Hybrid',
  requiredSkills: '',
  preferredSkills: '',
  qualification: '',
  experience: '',
  stipendOrSalary: '',
  duration: '',
  deadline: '',
  openings: '',
}

export default function IndustryOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState(() => loadSharedOpportunities())
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [editingOpportunity, setEditingOpportunity] = useState(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [formErrors, setFormErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')

  const visibleOpportunities = useMemo(() => {
    return opportunities.filter((opportunity) => selectedStatus === 'All' || opportunity.status === selectedStatus)
  }, [opportunities, selectedStatus])

  const openDetails = (opportunity) => {
    setEditingOpportunity(opportunity)
  }

  const closeOpportunity = (id) => {
    const updated = opportunities.map((opportunity) =>
      opportunity.id === id ? { ...opportunity, status: 'Closed' } : opportunity,
    )

    setOpportunities(updated)
    saveSharedOpportunities(updated)
  }

  const handleInput = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const splitSkills = (text) =>
    String(text || '')
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean)

  const validateForm = () => {
    const errors = {}
    const required = {
      title: formData.title,
      type: formData.type,
      domain: formData.domain,
      description: formData.description,
      location: formData.location,
      mode: formData.mode,
      requiredSkills: formData.requiredSkills,
      qualification: formData.qualification,
      experience: formData.experience,
      stipendOrSalary: formData.stipendOrSalary,
      duration: formData.duration,
      deadline: formData.deadline,
    }

    Object.entries(required).forEach(([key, value]) => {
      if (!String(value || '').trim()) {
        errors[key] = 'Required field'
      }
    })

    if (splitSkills(formData.requiredSkills).length === 0) {
      errors.requiredSkills = 'Add at least one skill'
    }

    if (formData.deadline) {
      const selectedDate = new Date(formData.deadline)
      const today = new Date(new Date().toDateString())
      if (selectedDate < today) {
        errors.deadline = 'Choose a future date'
      }
    }

    return errors
  }

  const submitOpportunity = () => {
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    const requiredSkills = splitSkills(formData.requiredSkills)
    const preferredSkills = splitSkills(formData.preferredSkills)
    const newOpportunity = {
      id: `opp-recruiter-${Date.now()}`,
      title: formData.title.trim(),
      role: formData.title.trim(),
      company: industryCompanyProfile.companyName,
      type: formData.type,
      domain: formData.domain.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      mode: formData.mode,
      requiredSkills,
      preferredSkills,
      qualification: formData.qualification.trim(),
      experience: formData.experience.trim(),
      stipendOrSalary: formData.stipendOrSalary.trim(),
      duration: formData.duration.trim(),
      deadline: formData.deadline,
      status: 'Active',
      sharedWithStudents: false,
      applicantsCount: 0,
      shortlistedCount: 0,
      applicants: [],
      logo: (industryCompanyProfile.companyName || 'NX').slice(0, 2).toUpperCase(),
    }

    const updated = [...loadSharedOpportunities(), newOpportunity]
    saveSharedOpportunities(updated)
    setOpportunities(updated)
    setShowCreateModal(false)
    setFormData(emptyForm)
    setFormErrors({})
    setSuccessMessage(`Opportunity ${newOpportunity.title} posted successfully.`)
    setTimeout(() => setSuccessMessage(''), 2500)
  }

  return (
    <DashboardLayout roleLabel="Industry / Recruiter" navItems={industryNavItems}>
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
            Opportunities
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
            Industry Opportunities
          </h1>
        </div>
        <button type="button" onClick={() => setShowCreateModal(true)} className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800">
          + Post Opportunity
        </button>
      </section>

      {successMessage && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
          {successMessage}
        </div>
      )}

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Active', 'Closed', 'Draft'].map((status) => (
            <button key={status} type="button" onClick={() => setSelectedStatus(status)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${selectedStatus === status ? 'bg-navy-900 text-white' : 'border border-slate-200 text-slate-700 hover:bg-slate-50'}`}> {status} </button>
          ))}
        </div>
      </section>

      <section className="mt-6 grid gap-4">
        {visibleOpportunities.map((opportunity) => (
          <article key={opportunity.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent/10 px-2 py-1 text-[10px] font-bold text-accent">{opportunity.type}</span>
                  <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${opportunity.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>{opportunity.status}</span>
                </div>
                <h2 className="mt-2 text-lg font-extrabold text-navy-900">{opportunity.title}</h2>
                <p className="text-xs text-slate-500">{opportunity.domain || opportunity.department || 'General'} · {opportunity.location}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50" onClick={() => openDetails(opportunity)}>Details</button>
                <button type="button" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50" onClick={() => closeOpportunity(opportunity.id)}>Close</button>
              </div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3 text-xs">
                <span className="font-bold text-slate-500">Required skills</span>
                <p className="mt-1 font-semibold text-navy-900">{(opportunity.requiredSkills || []).join(', ')}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-xs">
                <span className="font-bold text-slate-500">Deadline</span>
                <p className="mt-1 font-semibold text-navy-900">{opportunity.deadline}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-xs">
                <span className="font-bold text-slate-500">Applicants / Shortlisted</span>
                <p className="mt-1 font-semibold text-navy-900">{opportunity.applicantsCount || opportunity.applicants || 0} / {opportunity.shortlistedCount || opportunity.shortlisted || 0}</p>
              </div>
            </div>
          </article>
        ))}
      </section>

      {editingOpportunity && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-navy-900">Opportunity Detail</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Title</p>
              <p className="font-bold text-navy-900">{editingOpportunity.title}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Status</p>
              <p className="font-bold text-navy-900">{editingOpportunity.status}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
              <p className="text-xs uppercase tracking-wider text-slate-500">Description</p>
              <p className="font-medium text-slate-700">{editingOpportunity.description}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Required Skills</p>
              <p className="font-bold text-navy-900">{(editingOpportunity.requiredSkills || []).join(', ')}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Preferred Skills</p>
              <p className="font-bold text-navy-900">{(editingOpportunity.preferredSkills || []).join(', ')}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Qualification</p>
              <p className="font-bold text-navy-900">{editingOpportunity.qualification}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Location</p>
              <p className="font-bold text-navy-900">{editingOpportunity.location}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Compensation</p>
              <p className="font-bold text-navy-900">{editingOpportunity.stipendOrSalary || editingOpportunity.stipend}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Deadline</p>
              <p className="font-bold text-navy-900">{editingOpportunity.deadline}</p>
            </div>
          </div>
        </section>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setShowCreateModal(false)
                setFormErrors({})
                setFormData(emptyForm)
              }}
              className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <span className="text-xl">×</span>
            </button>

            <div className="mb-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
                Post Opportunity
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-navy-900">Create Opportunity</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-600">
                Opportunity Title*
                <input name="title" value={formData.title} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.title && <span className="text-red-600 text-[11px]">{formErrors.title}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600">
                Opportunity Type*
                <select name="type" value={formData.type} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900">
                  <option>Internship</option>
                  <option>Full-time</option>
                  <option>Part-time</option>
                </select>
              </label>

              <label className="text-xs font-bold text-slate-600">
                Domain*
                <input name="domain" value={formData.domain} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.domain && <span className="text-red-600 text-[11px]">{formErrors.domain}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600">
                Location*
                <input name="location" value={formData.location} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.location && <span className="text-red-600 text-[11px]">{formErrors.location}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600">
                Work Mode*
                <select name="mode" value={formData.mode} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900">
                  <option>Remote</option>
                  <option>Hybrid</option>
                  <option>On-site</option>
                </select>
              </label>

              <label className="text-xs font-bold text-slate-600">
                Qualification*
                <input name="qualification" value={formData.qualification} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.qualification && <span className="text-red-600 text-[11px]">{formErrors.qualification}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600 sm:col-span-2">
                Description*
                <textarea name="description" value={formData.description} onChange={handleInput} className="mt-1 min-h-28 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.description && <span className="text-red-600 text-[11px]">{formErrors.description}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600 sm:col-span-2">
                Required Skills* (one per line or comma separated)
                <textarea name="requiredSkills" value={formData.requiredSkills} onChange={handleInput} className="mt-1 min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" placeholder="C++\nDSA\nSQL\nReact" />
                {formErrors.requiredSkills && <span className="text-red-600 text-[11px]">{formErrors.requiredSkills}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600 sm:col-span-2">
                Preferred Skills
                <textarea name="preferredSkills" value={formData.preferredSkills} onChange={handleInput} className="mt-1 min-h-20 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
              </label>

              <label className="text-xs font-bold text-slate-600">
                Experience Required*
                <input name="experience" value={formData.experience} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.experience && <span className="text-red-600 text-[11px]">{formErrors.experience}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600">
                Stipend / Salary*
                <input name="stipendOrSalary" value={formData.stipendOrSalary} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.stipendOrSalary && <span className="text-red-600 text-[11px]">{formErrors.stipendOrSalary}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600">
                Duration*
                <input name="duration" value={formData.duration} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.duration && <span className="text-red-600 text-[11px]">{formErrors.duration}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600">
                Application Deadline*
                <input type="date" name="deadline" value={formData.deadline} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
                {formErrors.deadline && <span className="text-red-600 text-[11px]">{formErrors.deadline}</span>}
              </label>

              <label className="text-xs font-bold text-slate-600">
                Number of Openings
                <input type="number" min="1" name="openings" value={formData.openings} onChange={handleInput} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-medium text-navy-900" />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setShowCreateModal(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button type="button" onClick={submitOpportunity} className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800">
                Submit Opportunity
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
