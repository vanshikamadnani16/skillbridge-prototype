import { useState } from 'react'
import {
  Building2,
  Edit2,
  Globe,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  Sparkles,
  Users,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { collegeNavItems } from '../../components/college/collegeNavItems.js'
import {
  loadCollegeProfile,
  resetCollegeProfile,
  saveCollegeProfile,
} from '../../utils/collegeProfileStorage.js'

export default function CollegeProfile() {
  const [profile, setProfile] = useState(() => loadCollegeProfile())
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(() => loadCollegeProfile())
  const [toastMessage, setToastMessage] = useState('')

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleTpoChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      tpo: {
        ...prev.tpo,
        [field]: value,
      },
    }))
  }

  const handleDepartmentIntakeChange = (index, value) => {
    setFormData((prev) => {
      const updated = [...prev.departments]
      updated[index] = { ...updated[index], intake: Number(value) || 0 }
      return { ...prev, departments: updated }
    })
  }

  const handleSave = (e) => {
    e.preventDefault()
    saveCollegeProfile(formData)
    setProfile(formData)
    setIsEditing(false)
    showToast('Institutional profile updated successfully!')
  }

  const handleReset = () => {
    if (window.confirm('Reset institution profile to defaults?')) {
      const def = resetCollegeProfile()
      setProfile(def)
      setFormData(def)
      setIsEditing(false)
      showToast('Profile reset to default MNIT configuration.')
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
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-navy-900 border border-slate-200">
            <Building2 className="h-3.5 w-3.5 text-accent" />
            Institutional Master Configuration
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            College Profile & Accreditation Details
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage official institution identifiers, department intakes, placement cell contact details, and corporate MoUs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setFormData(profile)
                  setIsEditing(false)
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white hover:bg-accent-light shadow-sm"
              >
                <Save className="h-4 w-4" />
                Save Profile
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                title="Reset to original mock data"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Defaults
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800 shadow-sm"
              >
                <Edit2 className="h-3.5 w-3.5 text-accent" />
                Edit Institution Info
              </button>
            </>
          )}
        </div>
      </section>

      {/* Main Profile View / Edit Form */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Left Column (2 cols on lg) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Institution General Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-navy-900">Institution Identity</h2>
            <p className="text-xs text-slate-500">Official recognized university / college credentials</p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-navy-900">Full Institution Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-hidden"
                  />
                ) : (
                  <p className="mt-1 font-extrabold text-navy-900 text-lg">{profile.name}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy-900">Institute Category</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.instituteType}
                      onChange={(e) => handleInputChange('instituteType', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                    />
                  ) : (
                    <p className="mt-1 text-xs text-slate-700 font-semibold">{profile.instituteType}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900">AISHE / University Code</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.aisheCode}
                      onChange={(e) => handleInputChange('aisheCode', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                    />
                  ) : (
                    <p className="mt-1 text-xs text-navy-900 font-mono font-bold">{profile.aisheCode}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy-900">NIRF Ranking</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.nirfRank}
                      onChange={(e) => handleInputChange('nirfRank', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                    />
                  ) : (
                    <span className="mt-1 inline-block rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                      {profile.nirfRank}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900">NAAC Accreditation</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.naacGrade}
                      onChange={(e) => handleInputChange('naacGrade', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                    />
                  ) : (
                    <span className="mt-1 inline-block rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                      NAAC {profile.naacGrade}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900">Established Year</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.establishedYear}
                      onChange={(e) => handleInputChange('establishedYear', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                    />
                  ) : (
                    <p className="mt-1 text-xs text-slate-700 font-bold">{profile.establishedYear}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                <div>
                  <label className="block text-xs font-bold text-navy-900">Official Website</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                    />
                  ) : (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      {profile.website}
                    </a>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-900">Official Administration Email</label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={formData.officialEmail}
                      onChange={(e) => handleInputChange('officialEmail', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                    />
                  ) : (
                    <p className="mt-1 text-xs text-slate-700">{profile.officialEmail}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900">Campus Address</label>
                {isEditing ? (
                  <textarea
                    rows={2}
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  />
                ) : (
                  <p className="mt-1 text-xs text-slate-600 flex items-start gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                    <span>{profile.address}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Department Intakes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-navy-900">Approved Engineering Departments & Intake</h2>
            <p className="text-xs text-slate-500">Authorized batch capacities recognized by AICTE / Senate</p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase">
                  <tr>
                    <th className="p-3">Dept Code</th>
                    <th className="p-3">Department Name</th>
                    <th className="p-3">Head of Department</th>
                    <th className="p-3 text-right">Annual Intake</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {formData.departments?.map((dept, index) => (
                    <tr key={dept.code}>
                      <td className="p-3 font-bold text-navy-900">{dept.code}</td>
                      <td className="p-3 font-medium">{dept.name}</td>
                      <td className="p-3 text-slate-500">{dept.hod}</td>
                      <td className="p-3 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            value={dept.intake}
                            onChange={(e) => handleDepartmentIntakeChange(index, e.target.value)}
                            className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs text-right font-bold text-navy-900 focus:border-accent focus:outline-hidden"
                          />
                        ) : (
                          <span className="font-extrabold text-navy-900">{dept.intake} Seats</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: TPO & MoUs */}
        <div className="space-y-6">
          {/* Training & Placement Cell (TPO) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 text-teal">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-bold text-navy-900 text-sm">Placement Officer Contact</h3>
                <p className="text-[11px] text-slate-400">Primary point of contact for recruiters</p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-navy-900">TPO In-Charge Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.tpo?.name}
                    onChange={(e) => handleTpoChange('name', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  />
                ) : (
                  <p className="mt-1 font-extrabold text-navy-900">{profile.tpo?.name}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-navy-900">Designation</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.tpo?.designation}
                    onChange={(e) => handleTpoChange('designation', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  />
                ) : (
                  <p className="mt-0.5 text-slate-600">{profile.tpo?.designation}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-navy-900">Placement Cell Email</label>
                {isEditing ? (
                  <input
                    type="email"
                    value={formData.tpo?.email}
                    onChange={(e) => handleTpoChange('email', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  />
                ) : (
                  <p className="mt-0.5 text-slate-700 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span>{profile.tpo?.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold text-navy-900">Contact Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.tpo?.phone}
                    onChange={(e) => handleTpoChange('phone', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  />
                ) : (
                  <p className="mt-0.5 text-slate-700 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{profile.tpo?.phone}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold text-navy-900">Office Location</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.tpo?.office}
                    onChange={(e) => handleTpoChange('office', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                  />
                ) : (
                  <p className="mt-0.5 text-slate-600">{profile.tpo?.office}</p>
                )}
              </div>
            </div>
          </div>

          {/* Active Industry Partnerships Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy-900 text-sm">Active Industry MoUs</h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-navy-900">
                {profile.industryMoUs?.length || 5} MoUs
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {profile.industryMoUs?.map((mou) => (
                <div key={mou.partner} className="rounded-xl border border-slate-200 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-navy-900">{mou.partner}</p>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.2 text-[10px] font-bold text-emerald-700">
                      {mou.status}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600 text-[11px]">{mou.focus}</p>
                  <p className="mt-1 text-slate-400 text-[10px]">Signed: {mou.signedYear}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
