import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BrainCircuit,
  Briefcase,
  Calendar,
  Compass,
  FileCheck,
  FolderKanban,
  GraduationCap,
  Sparkles,
  UserRound,
} from 'lucide-react'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import StatCard from '../components/dashboard/StatCard.jsx'
import {
  proficiencyBadgeColors,
  proficiencyPercent,
} from '../data/defaultStudentProfile.js'
import { studentDashboard as fallbackData } from '../data/studentDashboard.js'
import {
  calculateOverallCompetency,
  loadStudentAssessment,
} from '../utils/skillAssessmentStorage.js'
import {
  getProfileCompletion,
  loadStudentProfile,
} from '../utils/studentProfileStorage.js'
import { applyToSharedOpportunity, getStudentApplications, getStudentVisibleSharedOpportunities } from '../utils/sharedOpportunityStorage.js'

const navItems = [
  { href: '#overview', label: 'Overview', active: true },
  { to: '/dashboard/student/assessment', label: 'Skill Assessment ✨' },
  { to: '/dashboard/student/skill-gap-analysis', label: 'Skill Gap Analysis' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'My Projects' },
  { href: '#internships', label: 'Opportunities' },
  { href: '#deadlines', label: 'Deadlines' },
  { to: '/dashboard/student/profile', label: 'Edit Profile ↗' },
]

export default function StudentDashboard() {
  const [profile, setProfile] = useState(() => loadStudentProfile())
  const [assessment, setAssessment] = useState(() => loadStudentAssessment('student-001'))
  const [visibleSharedOpportunities, setVisibleSharedOpportunities] = useState(() => getStudentVisibleSharedOpportunities())
  const [studentApplications, setStudentApplications] = useState(() => getStudentApplications('student-001'))

  useEffect(() => {
    // Reload when navigating back or when window receives update event
    const handleProfileUpdate = (e) => {
      if (e?.detail) {
        setProfile(e.detail)
      } else {
        setProfile(loadStudentProfile())
      }
    }

    const handleAssessmentUpdate = (e) => {
      if (e?.detail) {
        setAssessment(e.detail)
      } else {
        setAssessment(loadStudentAssessment('student-001'))
      }
    }

    const handleOpportunityShare = () => {
      setVisibleSharedOpportunities(getStudentVisibleSharedOpportunities())
    }

    const handleApplicationsUpdate = () => {
      setStudentApplications(getStudentApplications('student-001'))
    }

    window.addEventListener('student-profile-updated', handleProfileUpdate)
    window.addEventListener('student-assessment-updated', handleAssessmentUpdate)
    window.addEventListener('shared-opportunities-updated', handleOpportunityShare)
    window.addEventListener('shared-applications-updated', handleApplicationsUpdate)
    window.addEventListener('focus', () => {
      setProfile(loadStudentProfile())
      setAssessment(loadStudentAssessment('student-001'))
      setVisibleSharedOpportunities(getStudentVisibleSharedOpportunities())
      setStudentApplications(getStudentApplications('student-001'))
    })

    return () => {
      window.removeEventListener('student-profile-updated', handleProfileUpdate)
      window.removeEventListener('student-assessment-updated', handleAssessmentUpdate)
      window.removeEventListener('shared-opportunities-updated', handleOpportunityShare)
      window.removeEventListener('shared-applications-updated', handleApplicationsUpdate)
      window.removeEventListener('focus', () => {})
    }
  }, [])

  const completion = getProfileCompletion(profile)
  const overallScore = calculateOverallCompetency(assessment.assessedSkills || [])

  return (
    <DashboardLayout roleLabel="Student" navItems={navItems}>
      {/* Overview & Welcome Header */}
      <section id="overview" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
              Welcome, {profile.name || 'Student'}
            </h1>
            {profile.resume?.uploaded && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-teal border border-teal/20">
                <FileCheck className="h-3 w-3" />
                Resume Ready
              </span>
            )}
          </div>
          <p className="mt-1 text-slate-600 font-medium">
            {profile.degree} in {profile.branch} · {profile.yearOfStudy}
          </p>
          <p className="text-sm text-slate-500">
            {profile.college} · {profile.location}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            to="/dashboard/student/assessment"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-navy-800 transition"
          >
            <Sparkles className="h-4 w-4 text-accent" />
            Skill Assessment
          </Link>
          <Link
            to="/dashboard/student/profile"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-navy-900 shadow-xs hover:border-accent hover:text-accent transition"
          >
            <UserRound className="h-4 w-4" />
            Update Profile
          </Link>
          <a
            href="#internships"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-accent-light transition"
          >
            <Compass className="h-4 w-4" />
            Explore Opportunities
          </a>
        </div>
      </section>

      {/* Stat Cards Row */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={UserRound}
          label="Profile completion"
          value={`${completion}%`}
          hint={completion === 100 ? 'All sections verified' : 'Update skills & projects to reach 100%'}
        />
        <StatCard icon={Sparkles} label="Mapped skills" value={String(profile.skills.length)} />
        <StatCard icon={FolderKanban} label="Portfolio projects" value={String(profile.projects.length)} />
        <StatCard icon={Briefcase} label="Internship matches" value={String(fallbackData.internships.length)} />
      </div>

      {/* Profile Completion Bar Banner */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-navy-900">Student Profile Strength</p>
            <p className="text-xs text-slate-500">
              {completion >= 80
                ? 'High profile readiness — visible to top campus recruiters'
                : 'Complete remaining sections in your profile to boost AI matching scores'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-black text-accent">{completion}%</span>
            <Link
              to="/dashboard/student/profile"
              className="text-xs font-bold text-teal hover:underline flex items-center gap-1"
            >
              Edit Profile <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              completion >= 80 ? 'bg-teal' : completion >= 50 ? 'bg-accent' : 'bg-amber-500'
            }`}
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* Skill Assessment & Competency Status Banner */}
      <div className="mt-4 rounded-2xl border border-navy-800 bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-5 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-white">Skill Assessment & Competency Mapping</p>
                <span className="rounded-full bg-teal/20 px-2 py-0.5 text-[10px] font-bold text-teal border border-teal/30">
                  Module 2 Active
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {assessment.assessedSkills?.length || 0} skills evaluated · Competency Index: {overallScore}/100 across 10 structured domains
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/dashboard/student/assessment"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-accent-light transition"
            >
              Open Assessment Matrix <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Skills and Opportunities Grid */}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Skills Section */}
        <section id="skills" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-navy-900">Mapped Skills</h2>
              <p className="mt-0.5 text-xs text-slate-500">Self-mapped capabilities for recruiter search</p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard/student/assessment"
                className="text-xs font-bold text-teal hover:underline"
              >
                Assess
              </Link>
              <span className="text-slate-300">·</span>
              <Link
                to="/dashboard/student/profile#skills-section"
                className="text-xs font-bold text-accent hover:underline"
              >
                Manage
              </Link>
            </div>
          </div>

          <ul className="mt-4 space-y-3.5">
            {profile.skills.map((skill) => {
              const percent = proficiencyPercent[skill.proficiency] || 60
              return (
                <li key={skill.id || skill.name} className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-navy-900">{skill.name}</span>
                    <span
                      className={`rounded-md border px-2 py-0.5 font-semibold text-[10px] ${
                        proficiencyBadgeColors[skill.proficiency] || 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {skill.proficiency}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full transition-all ${
                        skill.proficiency === 'Advanced'
                          ? 'bg-teal'
                          : skill.proficiency === 'Intermediate'
                            ? 'bg-sky-500'
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        {/* Recommended Internships */}
        <section id="internships" className="xl:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Recommended Internships</h2>
                <p className="mt-0.5 text-xs text-slate-500">Matched with your active skills profile</p>
              </div>
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-bold text-accent">
                {fallbackData.internships.length} Available
              </span>
            </div>

            <div className="mt-4 grid gap-3">
              {fallbackData.internships.map((item) => (
                <article
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-navy-900">{item.title}</p>
                      <p className="text-sm text-slate-600">{item.company}</p>
                    </div>
                    <span className="rounded-full bg-teal/10 px-2.5 py-1 text-xs font-semibold text-teal">
                      {item.match}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">
                    {item.location} · {item.stipend}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Projects and Industry Opportunities Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Student Projects Portfolio */}
        <section id="projects" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-accent" />
              <div>
                <h2 className="text-lg font-bold text-navy-900">My Project Portfolio</h2>
                <p className="text-xs text-slate-500">Verified project contributions</p>
              </div>
            </div>
            <Link
              to="/dashboard/student/profile#projects-section"
              className="text-xs font-bold text-accent hover:underline"
            >
              + Add Project
            </Link>
          </div>

          <ul className="mt-4 space-y-3">
            {profile.projects.map((project) => (
              <li key={project.id || project.title} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-navy-900">{project.title}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      project.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : project.status === 'Ongoing'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{project.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {project.technologies.split(',').map((t) => (
                    <span
                      key={t.trim()}
                      className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-navy-900"
                    >
                      {t.trim()}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Industry Opportunities */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-teal" />
            <div>
              <h2 className="text-lg font-bold text-navy-900">Campus Industry Pipelines</h2>
              <p className="text-xs text-slate-500">Curated opportunities for your batch</p>
            </div>
          </div>
          <ul className="mt-4 space-y-3">
            {fallbackData.opportunities.map((item) => (
              <li key={item.title} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-navy-900">{item.title}</p>
                  <span className="rounded-md bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">
                    {item.type}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{item.company}</p>
              </li>
            ))}
            {visibleSharedOpportunities.map((item) => {
              const app = studentApplications.find((entry) => entry.opportunityId === item.id)
              return (
                <li key={item.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-navy-900">{item.role || item.title}</p>
                    <span className="rounded-md bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">
                      {item.type}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{item.company}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{item.location} · {item.stipendOrSalary || item.stipend}</p>
                  {app && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700">Status: {app.status}</span>
                      {app.status === 'Interview Scheduled' && app.interview && (
                        <span className="rounded-full bg-sky-50 px-2 py-1 text-[10px] font-bold text-sky-700">
                          Interview {app.interview.date} {app.interview.time} · {app.interview.mode} · {app.interview.meetingLink || app.interview.location}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      disabled={Boolean(app)}
                      onClick={() => {
                        applyToSharedOpportunity('student-001', item.id)
                        setStudentApplications(getStudentApplications('student-001'))
                      }}
                      className={`rounded-xl px-3 py-2 text-xs font-bold ${app ? 'bg-emerald-100 text-emerald-800 cursor-not-allowed' : 'bg-navy-900 text-white hover:bg-navy-800'}`}
                    >
                      {app ? app.status : 'Apply Now'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      {/* Deadlines Section */}
      <section id="deadlines" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-bold text-navy-900">Upcoming Deadlines & Drives</h2>
        </div>
        <ul className="mt-4 divide-y divide-slate-100">
          {fallbackData.deadlines.map((item) => (
            <li key={item.label} className="flex items-center justify-between py-3 text-sm">
              <span className="font-medium text-navy-900">{item.label}</span>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                {item.date}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </DashboardLayout>
  )
}

