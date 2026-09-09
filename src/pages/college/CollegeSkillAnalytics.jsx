import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  Filter,
  Flame,
  Layers,
  Lightbulb,
  PieChart as PieChartIcon,
  RefreshCw,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { collegeNavItems } from '../../components/college/collegeNavItems.js'
import {
  computeCollegeAnalytics,
  DEPARTMENT_OPTIONS,
  getSeverityBadgeStyle,
  YEAR_OPTIONS,
} from '../../utils/collegeAnalyticsEngine.js'

export default function CollegeSkillAnalytics() {
  const [selectedDept, setSelectedDept] = useState('All')
  const [selectedYear, setSelectedYear] = useState('All')
  const [toastMessage, setToastMessage] = useState('')

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // 1. Dynamic Analytics Computation derived from Department & Year filters
  const analytics = useMemo(() => {
    return computeCollegeAnalytics(selectedDept, selectedYear)
  }, [selectedDept, selectedYear])

  // Get current department label
  const currentDeptLabel = useMemo(() => {
    const opt = DEPARTMENT_OPTIONS.find((d) => d.id === selectedDept || d.name === selectedDept)
    return opt ? opt.name : 'All Engineering Departments'
  }, [selectedDept])

  return (
    <DashboardLayout roleLabel="College / Academia" navItems={collegeNavItems}>
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-fade-up">
          <Sparkles className="h-4 w-4 text-accent" />
          {toastMessage}
        </div>
      )}

      {/* 1. Page Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
            <BarChart3 className="h-3.5 w-3.5" />
            Institutional Intelligence & Alignment
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Skill Analytics
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Institution-level visibility into student capabilities, skill gaps and industry demand.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => showToast(`Skill analytics report exported for ${currentDeptLabel} (${selectedYear})!`)}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-800 shadow-sm"
          >
            <Download className="h-4 w-4 text-accent" />
            Export Analytics Report
          </button>
        </div>
      </section>

      {/* 3. & 4. DEPARTMENT & YEAR FILTERS BAR */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Filter className="h-3.5 w-3.5" /> Filter Cohort:
            </span>

            {/* 3. Department Filter */}
            <div className="min-w-[220px]">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-navy-900 focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
              >
                {DEPARTMENT_OPTIONS.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Year Filter */}
            <div className="min-w-[140px]">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-navy-900 focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr.id} value={yr.id}>
                    {yr.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Cohort Indicator & Reset */}
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">
              Active: <strong className="text-navy-900">{selectedDept === 'All' ? 'All Depts' : selectedDept}</strong> · <strong className="text-navy-900">{selectedYear}</strong>
            </span>

            {(selectedDept !== 'All' || selectedYear !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDept('All')
                  setSelectedYear('All')
                }}
                className="font-bold text-accent hover:underline inline-flex items-center gap-1"
              >
                <RefreshCw className="h-3 w-3" /> Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. OVERVIEW SUMMARY CARDS */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Students */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Total Students</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900/5 text-navy-900">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">
            {analytics.cohortTotal.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {selectedDept === 'All' && selectedYear === 'All' ? 'All engineering batches' : `Filtered: ${currentDeptLabel}`}
          </p>
        </div>

        {/* Skills Tracked */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Skills Tracked</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-sky-600">{analytics.skillsTracked}</p>
          <p className="mt-1 text-[11px] text-slate-400">Standardized across 6 industry domains</p>
        </div>

        {/* Students Assessed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Students Assessed</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 text-teal">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-teal">
            {analytics.cohortAssessed.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">84.6% diagnostic participation rate</p>
        </div>

        {/* Industry-Aligned Skills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Industry-Aligned Skills</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{analytics.industryAlignedSkills}</p>
          <p className="mt-1 text-[11px] text-emerald-700 font-medium">Readiness &gt;= 65% on live demand</p>
        </div>
      </section>

      {/* 5. TOP STUDENT SKILLS & 6. INDUSTRY SKILL DEMAND */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* 5. TOP STUDENT SKILLS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">Top Student Skills</h2>
                  <p className="text-xs text-slate-500">Most proficient capabilities among selected cohort</p>
                </div>
              </div>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-sky-700 border border-sky-200">
                Student Supply
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {analytics.topStudentSkills.map((item) => (
                <div key={item.id || item.skill}>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <div>
                      <span className="font-bold text-navy-900">{item.skill}</span>
                      <span className="ml-2 text-xs text-slate-400 font-normal">({item.category})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">~{item.studentCount} students</span>
                      <span className="font-extrabold text-navy-900 text-sm">{item.studentReadiness}%</span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal transition-all duration-500"
                      style={{ width: `${item.studentReadiness}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <span className="font-bold text-navy-900">Cohort Insight:</span> Strongest algorithmic & foundational mastery observed in <span className="font-semibold text-navy-900">C++, Python, and Data Structures</span>.
          </div>
        </div>

        {/* 6. INDUSTRY SKILL DEMAND */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                  <Flame className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">Industry Skill Demand</h2>
                  <p className="text-xs text-slate-500">Skills most frequently required by active hiring drives</p>
                </div>
              </div>
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-700 border border-orange-200">
                Market Index
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {analytics.industryDemandSkills.map((item) => (
                <div key={item.id || item.skill}>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <div>
                      <span className="font-bold text-navy-900">{item.skill}</span>
                      <span className="ml-2 text-xs text-emerald-600 font-bold">{item.growth}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">{item.openRoles} partner roles</span>
                      <span className="font-extrabold text-accent text-sm">{item.industryDemand}%</span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-400 to-accent transition-all duration-500"
                      style={{ width: `${item.industryDemand}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-orange-50/60 border border-orange-100 p-3 text-xs text-orange-950">
            <span className="font-bold">Recruiter Benchmark:</span> Highest volume hiring demand concentrated in <span className="font-semibold">Python, SQL, React, Cloud Computing, and Node.js</span>.
          </div>
        </div>
      </section>

      {/* 7. & 8. INSTITUTION SKILL GAPS (MOST IMPORTANT SECTION) */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Institution Skill Gaps</h2>
                <p className="text-xs text-slate-500">
                  Direct gap computation comparing Student Readiness against Recruiter Industry Demand
                </p>
              </div>
            </div>
          </div>

          {/* 8. Gap Formula & Severity Legend */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700 font-bold">
              Gap = Industry Demand - Student Readiness
            </span>
            <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
              High (&ge;30)
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              Medium (&ge;15)
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              Low (&lt;15)
            </span>
          </div>
        </div>

        {/* Skill Gap Comparison Table */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Skill & Domain</th>
                <th className="px-4 py-3.5 text-center">Student Readiness</th>
                <th className="px-4 py-3.5 text-center">Industry Demand</th>
                <th className="px-4 py-3.5 text-center">Calculated Gap (Δ)</th>
                <th className="px-4 py-3.5 text-center">Severity Classification</th>
                <th className="px-4 py-3.5 text-right">Students to Upskill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analytics.institutionGaps.map((row) => {
                const badge = getSeverityBadgeStyle(row.severity)
                return (
                  <tr key={row.id || row.skill} className="hover:bg-slate-50/80 transition">
                    {/* Skill Name */}
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-navy-900">{row.skill}</p>
                      <p className="text-xs text-slate-400">{row.category}</p>
                    </td>

                    {/* Student Readiness */}
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <div className="inline-flex flex-col items-center">
                        <span className="font-extrabold text-navy-900">{row.studentReadiness}%</span>
                        <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-sky-500" style={{ width: `${row.studentReadiness}%` }} />
                        </div>
                      </div>
                    </td>

                    {/* Industry Demand */}
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <div className="inline-flex flex-col items-center">
                        <span className="font-extrabold text-accent">{row.industryDemand}%</span>
                        <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-accent" style={{ width: `${row.industryDemand}%` }} />
                        </div>
                      </div>
                    </td>

                    {/* Gap Delta */}
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <span className={`text-base font-extrabold ${badge.textColor}`}>
                        +{row.gap}%
                      </span>
                    </td>

                    {/* Severity Badge */}
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <span className={`inline-block rounded-full border px-3 py-0.5 text-xs font-bold ${badge.className}`}>
                        {badge.label}
                      </span>
                    </td>

                    {/* Students to Upskill */}
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <p className="font-bold text-navy-900">~{row.studentsNeedingImprovement}</p>
                      <p className="text-[11px] text-slate-400">students</p>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 9. STUDENT READINESS DISTRIBUTION & 10. STUDENTS BY SKILL */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* 9. READINESS DISTRIBUTION */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 text-teal">
                <PieChartIcon className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Student Readiness Distribution</h2>
                <p className="text-xs text-slate-500">Cohort placement readiness breakdown</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              Avg: <strong className="text-navy-900">{analytics.avgReadiness}%</strong>
            </span>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-6">
            {/* Pie Chart */}
            <div className="h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.readinessDistribution}
                    innerRadius={46}
                    outerRadius={72}
                    paddingAngle={3}
                    dataKey="percent"
                  >
                    {analytics.readinessDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val}% of cohort`, 'Share']}
                    contentStyle={{
                      backgroundColor: '#0b1b33',
                      borderRadius: '12px',
                      color: '#fff',
                      border: 'none',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Distribution Legend & Descriptions */}
            <div className="space-y-2.5 flex-1 w-full">
              {analytics.readinessDistribution.map((tier) => (
                <div key={tier.name} className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: tier.color }} />
                      <span className="font-bold text-navy-900">{tier.name}</span>
                    </div>
                    <span className="font-extrabold text-navy-900 text-sm">{tier.percent}% ({tier.count})</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 pl-5">{tier.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 10. STUDENTS BY SKILL */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Students by Skill</h2>
                <p className="text-xs text-slate-500">Student headcount possessing each capability</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              Cohort Size: {analytics.cohortTotal}
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {analytics.studentsBySkill.map((s) => (
              <div key={s.id || s.skill}>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-navy-900">{s.skill}</span>
                    <span className="text-slate-400">({s.category})</span>
                  </div>
                  <span className="font-extrabold text-navy-900 text-sm">
                    {s.studentCount} <span className="text-xs font-normal text-slate-500">students</span>
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-navy-900 to-indigo-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.round((s.studentCount / analytics.cohortTotal) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. ACTIONABLE INSIGHTS / RECOMMENDED INSTITUTIONAL ACTIONS */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-navy-900">Recommended Institutional Actions</h2>
              <p className="text-xs text-slate-500">
                Rule-based curriculum interventions and remedial bootcamps derived from active skill gaps
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => showToast('Actionable curriculum proposal sent to Department HODs!')}
            className="rounded-xl border border-accent bg-accent/5 px-3.5 py-2 text-xs font-bold text-accent transition hover:bg-accent/10"
          >
            Broadcast to Academic Council
          </button>
        </div>

        {/* Action Cards Grid */}
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {analytics.recommendations.map((rec) => (
            <div
              key={rec.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition hover:border-slate-300 hover:bg-white hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-xs font-bold text-navy-900">
                    {rec.skill}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                    rec.priority === 'High Priority'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {rec.priority}
                  </span>
                </div>

                <h3 className="mt-3 font-bold text-navy-900 text-sm leading-snug">
                  {rec.title}
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {rec.action}
                </p>
              </div>

              <div className="mt-4 border-t border-slate-200/60 pt-3 space-y-1.5 text-xs">
                <p className="text-slate-500">
                  Target: <strong className="text-navy-900">{rec.targetGroup}</strong>
                </p>
                <p className="text-[11px] text-teal font-medium flex items-center gap-1">
                  <Zap className="h-3 w-3 shrink-0" /> {rec.expectedImpact}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => showToast(`Initiative "${rec.title}" approved for implementation!`)}
                    className="w-full rounded-xl bg-white border border-slate-200 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-100 transition"
                  >
                    Initiate Action Plan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  )
}
