import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Handshake,
  Landmark,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import StatCard from '../components/dashboard/StatCard.jsx'
import { collegeNavItems } from '../components/college/collegeNavItems.js'
import { collegeDashboard as data } from '../data/collegeDashboard.js'
import { loadCollegeProfile } from '../utils/collegeProfileStorage.js'
import { loadCollaborations } from '../utils/collegeCollaborationsStorage.js'

export default function CollegeDashboard() {
  const [profile, setProfile] = useState(() => loadCollegeProfile())
  const [collaborations, setCollaborations] = useState(() => loadCollaborations())

  useEffect(() => {
    const handleProfileUpdate = (e) => {
      if (e?.detail) setProfile(e.detail)
      else setProfile(loadCollegeProfile())
    }
    const handleCollabUpdate = (e) => {
      if (e?.detail) setCollaborations(e.detail)
      else setCollaborations(loadCollaborations())
    }

    window.addEventListener('college-profile-updated', handleProfileUpdate)
    window.addEventListener('college-collaborations-updated', handleCollabUpdate)

    return () => {
      window.removeEventListener('college-profile-updated', handleProfileUpdate)
      window.removeEventListener('college-collaborations-updated', handleCollabUpdate)
    }
  }, [])

  const pendingCollabsCount = collaborations.filter((c) => c.status === 'Pending Review' || c.status === 'Pending').length

  return (
    <DashboardLayout roleLabel="College / Academia" navItems={collegeNavItems}>
      {/* Institution Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-navy-900 p-6 text-white sm:p-8 shadow-sm">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-teal/20 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-accent-light">
              <Landmark className="h-3.5 w-3.5" />
              <span>{profile.instituteType || 'Institute of National Importance'}</span>
              <span className="text-white/40">·</span>
              <span>{profile.nirfRank || 'NIRF Ranked'}</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl text-white">
              {profile.name || data.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {profile.city}, {profile.state || 'India'} · AICTE Approved · NAAC {profile.naacGrade || 'A++'}
            </p>

            <p className="mt-3 text-sm text-slate-300/90 leading-relaxed">
              Real-time institutional talent analytics, curriculum skill-gap diagnostics, and active corporate hiring pipelines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard/college/students"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-slate-100 shadow-sm"
            >
              <Users className="h-4 w-4 text-accent" />
              Manage Students
            </Link>
            <Link
              to="/dashboard/college/skill-analytics"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-light shadow-sm"
            >
              <BarChart3 className="h-4 w-4" />
              Skill Analytics
            </Link>
            <Link
              to="/dashboard/college/collaborations"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
            >
              <Handshake className="h-4 w-4 text-teal" />
              Collaborations
              {pendingCollabsCount > 0 && (
                <span className="rounded-full bg-accent px-1.5 py-0.5 text-xs font-bold text-white">
                  {pendingCollabsCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </section>

      {/* 1.B Overview Statistics Cards */}
      <section className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard
            icon={Users}
            label="Total Students"
            value={data.stats.totalStudents.toLocaleString('en-IN')}
            hint="Active batch enrollment"
          />
          <StatCard
            icon={CheckCircle2}
            label="Students Assessed"
            value={data.stats.studentsAssessed.toLocaleString('en-IN')}
            hint="84.6% diagnostic rate"
          />
          <StatCard
            icon={Building2}
            label="Industry Partners"
            value={String(data.stats.industryPartners)}
            hint="Active corporate MoUs"
          />
          <StatCard
            icon={Briefcase}
            label="Active Opportunities"
            value={String(data.stats.activeOpportunities)}
            hint="Internships & Job drives"
          />
          <StatCard
            icon={GraduationCap}
            label="Placement Rate"
            value={`${data.stats.placementRate}%`}
            hint="+6% higher than 2025"
          />
        </div>
      </section>

      {/* 1.C Skill Overview Section: Top Student Skills vs Industry Demand */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Top Student Skills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Top Student Skills</h2>
                <p className="text-xs text-slate-500">Most proficient capabilities across batches</p>
              </div>
            </div>
            <Link
              to="/dashboard/college/skill-analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Deep View <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {data.topStudentSkills.map((item) => (
              <div key={item.skill}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-navy-900">{item.skill}</span>
                  <span className="text-xs font-medium text-slate-500">
                    <span className="font-bold text-navy-900">{item.count}</span> students ({item.percent}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal transition-all duration-500"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Industry Demand */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                <Flame className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Industry Skill Demand</h2>
                <p className="text-xs text-slate-500">Live demand index from corporate partners</p>
              </div>
            </div>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
              Live Index
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {data.industryDemandedSkills.map((item) => (
              <div key={item.skill}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-navy-900">{item.skill}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{item.openRoles} openings</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-navy-900">
                      {item.demandIndex}/100
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-400 to-accent transition-all duration-500"
                    style={{ width: `${item.demandIndex}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 1.D Skill Gap Overview & 1.E Placement Overview */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Skill Gap Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Institution-Level Skill Gaps</h2>
                <p className="text-xs text-slate-500">Key competency deficits needing attention</p>
              </div>
            </div>
            <Link
              to="/dashboard/college/reports"
              className="text-xs font-semibold text-accent hover:underline"
            >
              Curriculum Audit →
            </Link>
          </div>

          <div className="mt-5 divide-y divide-slate-100">
            {data.skillGaps.map((gap) => {
              const badgeClass =
                gap.severity === 'High'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : gap.severity === 'Medium'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'

              return (
                <div key={gap.skill} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-navy-900 text-sm">{gap.skill}</p>
                      <span className={`rounded-full border px-2 py-0.2 text-[10px] font-bold ${badgeClass}`}>
                        {gap.severity} Deficit
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Industry demand: <span className="font-medium text-slate-700">{gap.demand}</span> · Deficit gap: {gap.gap}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-extrabold text-rose-600">{gap.studentsNeedingImprovement}</p>
                    <p className="text-[11px] font-medium text-slate-500">students to upskill</p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-4 rounded-xl border border-accent/20 bg-accent/5 p-3.5">
            <div className="flex items-start gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-accent mt-0.5" />
              <div className="text-xs text-slate-700">
                <span className="font-semibold text-navy-900">AI Recommendation:</span> Schedule a 4-week weekend workshop on <span className="font-semibold">Cloud Computing & Node.js Microservices</span> to resolve the top 2 bottlenecks before final placements.
              </div>
            </div>
          </div>
        </div>

        {/* 1.E Placement Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 text-teal">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Placement Overview</h2>
                <p className="text-xs text-slate-500">Current cohort outcomes and drive statuses</p>
              </div>
            </div>
            <Link
              to="/dashboard/college/placements"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Full Roster <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* 4 KPI metrics */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-emerald-50/70 p-3 text-center border border-emerald-100">
              <p className="text-xs font-medium text-emerald-800">Placed</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-700">{data.placementOverview.placed}</p>
              <p className="text-[10px] text-emerald-600">Students</p>
            </div>
            <div className="rounded-xl bg-sky-50/70 p-3 text-center border border-sky-100">
              <p className="text-xs font-medium text-sky-800">Shortlisted</p>
              <p className="mt-1 text-xl font-extrabold text-sky-700">{data.placementOverview.shortlisted}</p>
              <p className="text-[10px] text-sky-600">In review</p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3 text-center border border-amber-100">
              <p className="text-xs font-medium text-amber-800">Interviews</p>
              <p className="mt-1 text-xl font-extrabold text-amber-700">{data.placementOverview.interviewsScheduled}</p>
              <p className="text-[10px] text-amber-600">Scheduled</p>
            </div>
            <div className="rounded-xl bg-slate-100/70 p-3 text-center border border-slate-200">
              <p className="text-xs font-medium text-slate-700">Seeking</p>
              <p className="mt-1 text-xl font-extrabold text-navy-900">{data.placementOverview.seeking}</p>
              <p className="text-[10px] text-slate-500">Students</p>
            </div>
          </div>

          {/* Placement Progress bar */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-navy-900">Overall Placement Progress</span>
              <span className="font-bold text-teal">{data.placementOverview.placementRate}% Achieved</span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal to-emerald-500 transition-all duration-500"
                style={{ width: `${data.placementOverview.placementRate}%` }}
              />
            </div>
          </div>

          {/* Branch-wise mini bars */}
          <div className="mt-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Branch Conversion</p>
            {data.placementOverview.branchWise.map((b) => (
              <div key={b.branch} className="flex items-center gap-3 text-xs">
                <span className="w-10 font-bold text-navy-900">{b.branch}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-navy-800"
                    style={{ width: `${b.rate}%` }}
                  />
                </div>
                <span className="w-12 text-right font-semibold text-slate-600">{b.rate}%</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 1.F Recent Activity Feed & Active Collaborations Preview */}
      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Recent Activity (2 cols on lg) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Recent Institutional Activity</h2>
                <p className="text-xs text-slate-500">Live events across assessments, drives, and partnerships</p>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {data.recentActivity.map((act) => (
              <div key={act.id} className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 transition hover:bg-slate-50">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white shadow-xs border border-slate-200 text-navy-800">
                  {act.type === 'assessment' && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                  {act.type === 'opportunity' && <Briefcase className="h-4 w-4 text-sky-600" />}
                  {act.type === 'shortlist' && <GraduationCap className="h-4 w-4 text-accent" />}
                  {act.type === 'collaboration' && <Handshake className="h-4 w-4 text-indigo-600" />}
                  {act.type === 'interview' && <Clock className="h-4 w-4 text-purple-600" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-navy-900 truncate">{act.title}</p>
                    <span className="text-[11px] text-slate-500 shrink-0">{act.time}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{act.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Quicklinks & Active Industry Links */}
        <div className="flex flex-col gap-6">
          {/* Quick Action Navigation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-bold text-navy-900 text-sm">Quick Workspace Shortcuts</h3>
            <div className="mt-3 space-y-2">
              <Link
                to="/dashboard/college/students"
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-100"
              >
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-accent" />
                  Student Management
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <Link
                to="/dashboard/college/opportunities"
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-100"
              >
                <span className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-teal" />
                  Industry Opportunities
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <Link
                to="/dashboard/college/reports"
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-100"
              >
                <span className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-indigo-600" />
                  Institutional Reports
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <Link
                to="/dashboard/college/profile"
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-100"
              >
                <span className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-orange-600" />
                  College Profile Settings
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Industry Collaborations Snapshot */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex-1">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy-900 text-sm">Active Collaborations</h3>
              <Link to="/dashboard/college/collaborations" className="text-xs font-semibold text-accent hover:underline">
                View All
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {collaborations.slice(0, 3).map((item) => (
                <div key={item.id || item.projectTitle} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-xs text-navy-900 truncate">{item.company}</p>
                    <span className="shrink-0 rounded-full bg-teal/10 px-2 py-0.5 text-[10px] font-bold text-teal">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 line-clamp-1">{item.projectTitle}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{item.studentsCount || 6} students enrolled</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </DashboardLayout>
  )
}
