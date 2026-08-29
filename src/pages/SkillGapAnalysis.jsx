import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Briefcase,
  BrainCircuit,
  Gauge,
  Target,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import { TARGET_ROLES } from '../data/skillAssessmentTaxonomy.js'
import {
  loadStudentAssessment,
  saveStudentAssessment,
} from '../utils/skillAssessmentStorage.js'
import {
  calculateRoleReadiness,
  generateLearningRecommendations,
  getTargetRoleById,
} from '../utils/skillGapAnalysis.js'

const navItems = [
  { to: '/dashboard/student', label: '← Dashboard' },
  { to: '/dashboard/student/profile', label: 'Student Profile' },
  { to: '/dashboard/student/assessment', label: 'Skill Assessment ✨' },
  { href: '#skill-gap-analysis', label: 'Skill Gap Analysis', active: true },
  { to: '/dashboard/student/profile', label: 'Resume' },
  { to: '/dashboard/student/profile', label: 'Projects' },
]

export default function SkillGapAnalysis() {
  const [assessment, setAssessment] = useState(() => loadStudentAssessment('student-001'))

  useEffect(() => {
    const handleAssessmentUpdate = (event) => {
      setAssessment(event?.detail || loadStudentAssessment('student-001'))
    }

    window.addEventListener('student-assessment-updated', handleAssessmentUpdate)
    window.addEventListener('focus', () => setAssessment(loadStudentAssessment('student-001')))

    return () => {
      window.removeEventListener('student-assessment-updated', handleAssessmentUpdate)
      window.removeEventListener('focus', () => setAssessment(loadStudentAssessment('student-001')))
    }
  }, [])

  const assessedSkills = assessment?.assessedSkills || []
  const selectedTargetRoleId = assessment?.targetRoleId || 'full-stack-sde'
  const selectedRole = getTargetRoleById(selectedTargetRoleId)

  const gapData = useMemo(
    () => calculateRoleReadiness(assessedSkills, selectedTargetRoleId),
    [assessedSkills, selectedTargetRoleId],
  )

  const recommendations = useMemo(
    () => generateLearningRecommendations(assessedSkills, selectedTargetRoleId),
    [assessedSkills, selectedTargetRoleId],
  )

  const readinessChartData = [
    { name: 'Matched', value: gapData.matched.length, fill: '#10b981' },
    { name: 'Partial', value: gapData.partial.length, fill: '#f59e0b' },
    { name: 'Missing', value: gapData.missing.length, fill: '#ef4444' },
  ]

  const comparisonData = gapData.comparison.map((item) => ({
    skill: item.skillName,
    current: item.currentPercent,
    required: item.requiredPercent,
    status: item.status,
  }))

  const roleOptions = TARGET_ROLES

  return (
    <DashboardLayout roleLabel="Student" navItems={navItems}>
      <div id="skill-gap-analysis" className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
              <BrainCircuit className="h-4 w-4" />
              SIH Module 3 · Skill-Gap Analysis
            </div>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy-900">
              Skill Gap Analysis
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              Understand where you are, identify what industry expects, and know what to learn next.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Target Role
            </label>
            <select
              value={selectedTargetRoleId}
              onChange={(e) => {
                const nextAssessment = saveStudentAssessment(
                  {
                    ...assessment,
                    targetRoleId: e.target.value,
                  },
                  'student-001',
                )
                setAssessment(nextAssessment)
              }}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-navy-900 shadow-xs focus:border-accent focus:outline-none"
            >
              {roleOptions.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Target Role</p>
              <Target className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-3 text-lg font-black text-navy-900">{selectedRole.title}</p>
            <p className="mt-1 text-[11px] text-slate-500">{selectedRole.department}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Overall Readiness</p>
              <Gauge className="h-4 w-4 text-teal" />
            </div>
            <p className="mt-3 text-3xl font-black text-navy-900">{gapData.readiness}%</p>
            <p className="mt-1 text-[11px] text-slate-500">Role readiness score</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Assessed Skills</p>
              <Briefcase className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="mt-3 text-3xl font-black text-navy-900">{assessedSkills.length}</p>
            <p className="mt-1 text-[11px] text-slate-500">Mapped across your profile and assessment</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-navy-900">Readiness Snapshot</h2>
            </div>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={readinessChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {readinessChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-2 text-xs">
              {readinessChartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                  <span className="flex items-center gap-2 font-semibold text-slate-700">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.fill }} />
                    {item.name}
                  </span>
                  <span className="font-black text-navy-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
            <div className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-teal" />
              <h2 className="text-base font-bold text-navy-900">Strong Skills</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {gapData.matched.length === 0 ? (
                <p className="text-xs text-slate-500">No matched benchmark skills yet.</p>
              ) : (
                gapData.matched.map((item) => (
                  <div key={item.skillName} className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-900">✓ {item.skillName}</span>
                      <span className="text-[10px] font-bold text-emerald-700">Met</span>
                    </div>
                    <p className="mt-1 text-[10px] text-emerald-700">
                      {item.currentLevel} / {item.requiredLevel}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-bold text-navy-900">Partial Gaps</h3>
              <div className="mt-3 space-y-2">
                {gapData.partial.length === 0 ? (
                  <p className="text-xs text-slate-500">No partial gaps for this role.</p>
                ) : (
                  gapData.partial.map((item) => (
                    <div key={item.skillName} className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">
                      <span className="font-semibold text-amber-900">△ {item.skillName}</span>
                      <span className="text-amber-700">{item.currentLevel || 'Unassessed'} → {item.requiredLevel}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
            <div className="flex items-center gap-2">
              <TriangleAlert className="h-5 w-5 text-red-500" />
              <h2 className="text-base font-bold text-navy-900">Critical Skill Gaps</h2>
            </div>
            <div className="mt-4 space-y-2">
              {gapData.missing.length === 0 ? (
                <p className="text-xs text-slate-500">No critical gaps found; you are aligned with the selected role.</p>
              ) : (
                gapData.missing.map((item) => (
                  <div key={item.skillName} className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-3 text-xs">
                    <span className="font-semibold text-red-800">✕ {item.skillName}</span>
                    <span className="text-red-700">Required: {item.requiredLevel}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-navy-900">Recommended Learning</h2>
            </div>
            <div className="mt-4 space-y-3">
              {recommendations.length === 0 ? (
                <p className="text-xs text-slate-500">No learning actions required for the selected role and skill set.</p>
              ) : (
                recommendations.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-navy-900">{item.skillName}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                        {item.priority}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">{item.action}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-accent" />
            <h2 className="text-base font-bold text-navy-900">Skill Comparison</h2>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-2 text-left text-xs">
              <thead>
                <tr className="text-slate-500">
                  <th className="px-3 py-2 font-bold uppercase tracking-wider">Skill</th>
                  <th className="px-3 py-2 font-bold uppercase tracking-wider">Current Level</th>
                  <th className="px-3 py-2 font-bold uppercase tracking-wider">Required Level</th>
                  <th className="px-3 py-2 font-bold uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((item) => (
                  <tr key={item.skill} className="rounded-xl bg-slate-50">
                    <td className="rounded-l-xl px-3 py-3 font-bold text-navy-900">{item.skill}</td>
                    <td className="px-3 py-3 text-slate-700">{item.current ? item.current : 'Unassessed'}</td>
                    <td className="px-3 py-3 text-slate-700">{item.required}</td>
                    <td className="rounded-r-xl px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                          item.status === 'Matched'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.status === 'Partial'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-navy-900">Role Benchmark Summary</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: 0, bottom: 50 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="skill" angle={-25} textAnchor="end" tick={{ fontSize: 10, fill: '#475569' }} interval={0} />
                <YAxis tick={{ fontSize: 10, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="required" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="current" fill="#0f9d8e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-navy-800 bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-6 text-white shadow-xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-accent-light">SIH Value Proposition</p>
              <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                Understand where you are → identify what industry expects → know what to learn next.
              </h3>
            </div>
            <Link
              to="/dashboard/student/assessment"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-extrabold text-white shadow-lg hover:bg-accent-light transition"
            >
              Review Assessment <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
