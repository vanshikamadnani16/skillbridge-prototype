import { useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { industryNavItems } from '../../components/industry/industryNavItems.js'
import { industryStudents, opportunityData } from '../../data/industryData.js'
import { calculateMatchPercentage } from '../../utils/industryMatching.js'

export default function IndustryCandidatesPage() {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [year, setYear] = useState('All')
  const [skill, setSkill] = useState('All')
  const [readiness, setReadiness] = useState('All')
  const [availability, setAvailability] = useState('All')
  const [selectedOpportunity, setSelectedOpportunity] = useState(opportunityData[0])

  const departments = useMemo(() => ['All', ...Array.from(new Set(industryStudents.map((student) => student.department)))], [industryStudents])
  const years = useMemo(() => ['All', ...Array.from(new Set(industryStudents.map((student) => student.year)))], [industryStudents])
  const skills = useMemo(() => ['All', ...Array.from(new Set(industryStudents.flatMap((student) => student.keySkills || [])))], [industryStudents])

  const filtered = useMemo(() => {
    return industryStudents.filter((student) => {
      const nameMatch = student.name.toLowerCase().includes(search.toLowerCase()) || student.keySkills.some((s) => s.toLowerCase().includes(search.toLowerCase()))
      const deptMatch = department === 'All' || student.department === department
      const yearMatch = year === 'All' || student.year === year
      const skillMatch = skill === 'All' || student.keySkills.some((s) => s === skill)
      const readinessMatch = readiness === 'All' ||
        (readiness === 'High' && student.readinessScore >= 80) ||
        (readiness === 'Medium' && student.readinessScore >= 50 && student.readinessScore < 80) ||
        (readiness === 'Low' && student.readinessScore < 50)
      const availabilityMatch = availability === 'All' || student.availability === availability

      return nameMatch && deptMatch && yearMatch && skillMatch && readinessMatch && availabilityMatch
    })
  }, [search, department, year, skill, readiness, availability])

  return (
    <DashboardLayout roleLabel="Industry / Recruiter" navItems={industryNavItems}>
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
            Candidate Discovery
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
            Candidates
          </h1>
        </div>
        <select value={selectedOpportunity.title} onChange={(e) => setSelectedOpportunity(opportunityData.find((op) => op.title === e.target.value) || opportunityData[0])} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold">
          {opportunityData.map((opp) => <option key={opp.id}>{opp.title}</option>)}
        </select>
      </section>

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-6">
          <input value={search} placeholder="Search name / skill / department" onChange={(e) => setSearch(e.target.value)} className="md:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-navy-900" />
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
            {departments.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
            {years.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={skill} onChange={(e) => setSkill(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
            {skills.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={readiness} onChange={(e) => setReadiness(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
            <option>All</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
            <option>All</option>
            <option>Available</option>
            <option>Not Available</option>
          </select>
        </div>
      </section>

      <section className="mt-5 grid gap-4">
        {filtered.map((student) => {
          const match = calculateMatchPercentage(selectedOpportunity.requiredSkills, student.keySkills)
          return (
            <article key={student.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-xs font-extrabold text-white">{student.name.split(' ').map((n) => n[0]).slice(0,2).join('')}</span>
                    <div>
                      <h2 className="text-lg font-extrabold text-navy-900">{student.name}</h2>
                      <p className="text-xs text-slate-500">{student.department} · {student.year} · {student.location}</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-700">Match {match}%</span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">{student.availability}</span>
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-5">
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Top Skills</p>
                  <p className="mt-1 text-sm font-semibold text-navy-900">{student.keySkills.slice(0,3).join(', ')}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Readiness</p>
                  <p className="mt-1 text-sm font-semibold text-navy-900">{student.readinessScore}%</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Assessment</p>
                  <p className="mt-1 text-sm font-semibold text-navy-900">{student.assessment.overallScore}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Projects</p>
                  <p className="mt-1 text-sm font-semibold text-navy-900">{student.projects.length}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Availability</p>
                  <p className="mt-1 text-sm font-semibold text-navy-900">{student.availability}</p>
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </DashboardLayout>
  )
}
