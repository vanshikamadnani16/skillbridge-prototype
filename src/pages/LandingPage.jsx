import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  GraduationCap,
  Landmark,
  Network,
  Sparkles,
  Target,
} from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import RoleCard from '../components/RoleCard.jsx'
import Footer from '../components/Footer.jsx'

const roles = [
  {
    id: 'student',
    icon: GraduationCap,
    title: 'Student',
    subtitle: 'Learners',
    description:
      'Build a verified skill profile, discover internships, and track placement-ready opportunities.',
    points: ['Skill mapping', 'Internship discovery', 'Placement readiness'],
    accent: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'industry',
    icon: Building2,
    title: 'Industry / Recruiter',
    subtitle: 'Employers',
    description:
      'Publish roles, find students whose skills match your requirements, and hire with more signal.',
    points: ['Role posting', 'Skill-aligned talent', 'Campus collaboration'],
    accent: 'bg-orange-50 text-orange-700',
  },
  {
    id: 'college',
    icon: Landmark,
    title: 'College / Academia',
    subtitle: 'Institutions',
    description:
      'Connect curriculum with industry demand and support students through internships and placement.',
    points: ['Skill gap visibility', 'Industry partnerships', 'Placement support'],
    accent: 'bg-teal-50 text-teal-700',
  },
]

const dashboardPaths = {
  student: '/dashboard/student',
  college: '/dashboard/college',
  industry: '/dashboard/industry',
}

export default function LandingPage() {
  const [selectedRole, setSelectedRole] = useState(null)
  const navigate = useNavigate()

  return (
    <div id="top" className="min-h-svh bg-slate-50">
      <Navbar />

      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-10 h-72 w-72 rounded-full bg-teal/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-accent-light" />
              Smart India Hackathon 2026
            </p>
            <h1 className="animate-fade-up animate-delay-100 mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Academia–Industry SkillBridge
            </h1>
            <p className="animate-fade-up animate-delay-200 mt-4 max-w-xl text-lg text-slate-300">
              Connecting Student Skills with Industry Opportunities
            </p>
            <p className="animate-fade-up animate-delay-300 mt-4 max-w-xl text-sm leading-6 text-slate-400">
              A collaboration portal for skill mapping, internships, and
              placement — bringing students, colleges, and industry onto one
              professional platform.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#roles"
                className="inline-flex items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-light"
              >
                Choose your role
              </a>
              <a
                href="#about"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                How it works
              </a>
            </div>
          </div>

          <div className="animate-fade-up animate-delay-200 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-sm font-semibold text-slate-200">Platform overview</p>
            <div className="mt-5 grid gap-4">
              {[
                {
                  icon: Target,
                  title: 'Skill mapping',
                  text: 'Align student capabilities with what industry actually needs.',
                },
                {
                  icon: Network,
                  title: 'Internships',
                  text: 'Create a shared pipeline between campuses and recruiters.',
                },
                {
                  icon: GraduationCap,
                  title: 'Placement',
                  text: 'Support outcomes with clearer matching and collaboration.',
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 rounded-xl bg-navy-800/70 p-4">
                  <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-accent-light" />
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-400">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">
          Why SkillBridge
        </p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-navy-900">
          One portal for academia and industry to collaborate on talent.
        </h2>
        <p className="mt-4 max-w-3xl text-slate-600">
          Students struggle to present skills that recruiters can trust. Industry
          spends time searching across campuses. Colleges need visibility into
          skill gaps. SkillBridge is designed as a shared workspace for those
          three roles — without replacing your existing placement process.
        </p>
      </section>

      <section id="roles" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">
              Get started
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              Select your role
            </h2>
            <p className="mt-3 text-slate-600">
              Choose how you will use the portal. Dashboards for each role will
              be added in later steps.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {roles.map((role) => (
              <RoleCard
                key={role.id}
                {...role}
                selected={selectedRole === role.id}
                onSelect={() => {
                  setSelectedRole(role.id)
                  navigate(dashboardPaths[role.id])
                }}
              />
            ))}
          </div>

          {selectedRole && (
            <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              You selected{' '}
              <span className="font-semibold text-navy-900">
                {roles.find((role) => role.id === selectedRole)?.title}
              </span>
              . Role workspaces will be built next.
            </p>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
