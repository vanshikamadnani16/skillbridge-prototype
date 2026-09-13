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
  const [verification, setVerification] = useState('All')
  const [minimumProficiency, setMinimumProficiency] = useState('All')
  const [readiness, setReadiness] = useState('All')
  const [availability, setAvailability] = useState('All')
  const [selectedOpportunity, setSelectedOpportunity] = useState(opportunityData[0])

  const departments = useMemo(() => ['All', ...Array.from(new Set(industryStudents.map((student) => student.department)))], [industryStudents])
  const years = useMemo(() => ['All', ...Array.from(new Set(industryStudents.map((student) => student.year)))], [industryStudents])
  const skills = useMemo(() => ['All', ...Array.from(new Set(industryStudents.flatMap((student) => (student.keySkills || []).concat((student.skills || []).map((s) => s.name)))))], [industryStudents])

  const filtered = useMemo(() => {
    return industryStudents.filter((student) => {
      const studentSkillNames = (student.skills || []).map((s) => String(s.name || ''))
      const candidateSkillNames = (student.keySkills || []).concat(studentSkillNames)
      const nameMatch = student.name.toLowerCase().includes(search.toLowerCase()) || candidateSkillNames.some((s) => s.toLowerCase().includes(search.toLowerCase()))
      const deptMatch = department === 'All' || student.department === department
      const yearMatch = year === 'All' || student.year === year
      const skillMatch = skill === 'All' || candidateSkillNames.some((s) => s === skill)
      const studentVerifiedSkillLevel = (student.skills || []).filter((s) => s.verified).some((s) => s.name === skill)
      const verificationMatch = verification === 'All' ||
        (verification === 'Verified Only' && studentVerifiedSkillLevel) ||
        (verification === 'Unverified Only' && !studentVerifiedSkillLevel)
      const minLevelWeight = {
        'All': 0,
        'Beginner': 1,
        'Intermediate': 2,
        'Advanced': 3,
        'Expert': 4,
      }
      const profOrder = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3, 'Expert': 4 }
      const minimumSkillInCandidate = (student.skills || []).filter((s) => s.name === skill || skill === 'All')
      const minimumProficiencyMatch = minimumProficiency === 'All' ||
        minimumSkillInCandidate.length === 0 ||
        minimumSkillInCandidate.some((s) => profOrder[s.proficiency || 'Beginner'] >= profOrder[minimumProficiency])
      const readinessMatch = readiness === 'All' ||
        (readiness === 'High' && student.readinessScore >= 80) ||
        (readiness === 'Medium' && student.readinessScore >= 50 && student.readinessScore < 80) ||
        (readiness === 'Low' && student.readinessScore < 50)
      const availabilityMatch = availability === 'All' || student.availability === availability

      return nameMatch && deptMatch && yearMatch && skillMatch && verificationMatch && minimumProficiencyMatch && readinessMatch && availabilityMatch
    })
  }, [search, department, year, skill, verification, minimumProficiency, readiness, availability])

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
        <div className="grid gap-3 md:grid-cols-7">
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
          <select value={verification} onChange={(e) => setVerification(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
            <option>All</option>
            <option>Verified Only</option>
            <option>Unverified Only</option>
          </select>
          <select value={minimumProficiency} onChange={(e) => setMinimumProficiency(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
            <option>All</option>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
            <option>Expert</option>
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

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          Verified skills are based on SkillBridge skill assessments and are intended to help recruiters evaluate candidate competency beyond self-declared resumes.
        </p>
      </section>

      <section className="mt-5 grid gap-4">
        {filtered.map((student) => {
          const match = calculateMatchPercentage(selectedOpportunity.requiredSkills, student.skills || student.keySkills || [])
          const verifiedSkills = (student.skills || []).filter((s) => s.verified)
          const matchLabel = match === null ? 'N/A' : `${match}%`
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
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-700">Match {matchLabel}</span>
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
              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                  Candidate Skills
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(student.skills || []).length ? (student.skills || []).map((skillItem) => (
                    <span key={skillItem.name} className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${skillItem.verified ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>
                      {skillItem.name} {skillItem.verified ? `✓ Verified — ${skillItem.score || 80}% — ${skillItem.proficiency || 'Intermediate'}` : 'Assessment Required'}
                    </span>
                  )) : (student.keySkills || []).slice(0, 3).map((key) => <span key={key} className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700">{key}</span>)}
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </DashboardLayout>
  )
}
