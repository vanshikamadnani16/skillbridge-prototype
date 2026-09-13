import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Briefcase,
  Check,
  CheckCircle2,
  Code2,
  FileCheck,
  FileText,
  GraduationCap,
  HelpCircle,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import ResumeModal from '../components/profile/ResumeModal.jsx'
import {
  DEGREE_OPTIONS,
  PROFICIENCY_LEVELS,
  PROJECT_STATUSES,
  SUGGESTED_SKILLS,
  YEAR_OF_STUDY_OPTIONS,
  proficiencyBadgeColors,
  proficiencyPercent,
} from '../data/defaultStudentProfile.js'
import {
  getProfileSectionStatus,
  loadStudentProfile,
  resetStudentProfile,
  saveStudentProfile,
} from '../utils/studentProfileStorage.js'
import {
  classifyProficiency,
  getAssessmentQuestions,
  scoreAssessment,
  skillGapRecommendation,
} from '../utils/verifiedSkillAssessment.js'

const navItems = [
  { to: '/dashboard/student', label: '← Back to Dashboard' },
  { to: '/dashboard/student/assessment', label: 'Skill Assessment ✨' },
  { href: '#basic-info', label: '1. Basic Information', active: true },
  { href: '#skills-section', label: '2. Skills & Proficiency' },
  { href: '#academic-section', label: '3. Academic Information' },
  { href: '#projects-section', label: '4. Projects Portfolio' },
  { href: '#resume-section', label: '5. Resume & Documents' },
]

export default function StudentProfile() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(() => loadStudentProfile())
  const [newSkillName, setNewSkillName] = useState('')
  const [newSkillProficiency, setNewSkillProficiency] = useState('Intermediate')
  const [showResumeModal, setShowResumeModal] = useState(false)
  const [toastMessage, setToastMessage] = useState(null)
  const [assessmentSkill, setAssessmentSkill] = useState(null)
  const [assessmentQuestions, setAssessmentQuestions] = useState([])
  const [assessmentAnswers, setAssessmentAnswers] = useState({})
  const [assessmentQuestionIndex, setAssessmentQuestionIndex] = useState(0)
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false)
  const [assessmentResult, setAssessmentResult] = useState(null)

  // Project form modal / expand state
  const [showAddProject, setShowAddProject] = useState(false)
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    technologies: '',
    status: 'Ongoing',
  })

  // Sync profile completion stats
  const sectionStatus = getProfileSectionStatus(profile)

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null)
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [toastMessage])

  // Basic info change handler
  const handleBasicChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }))
  }

  // Skill handlers
  const handleAddSkill = (name, proficiency = newSkillProficiency) => {
    const trimmed = String(name || '').trim()
    if (!trimmed) return

    const exists = (profile.skills || []).some(
      (s) => s?.name && s.name.trim().toLowerCase() === trimmed.toLowerCase(),
    )
    if (exists) {
      setToastMessage({
        type: 'warning',
        text: `"${trimmed}" is already in your skills list.`,
      })
      return
    }

    const uniqueId = `skill-${Date.now()}-${Math.floor(Math.random() * 10000)}`
    const newSkill = {
      id: uniqueId,
      name: trimmed,
      proficiency: proficiency || 'Intermediate',
      status: 'assessment-required',
      verified: false,
      assessmentCompleted: false,
      score: null,
      percentage: null,
      skillGaps: [],
      recommendations: [],
      category: 'programming',
    }

    setProfile((prev) => ({
      ...prev,
      skills: [...(prev.skills || []), newSkill],
    }))
    setNewSkillName('')
  }

  const handleRemoveSkill = (skillToRemove) => {
    setProfile((prev) => {
      const updatedSkills = (prev.skills || []).filter((s) => {
        if (!s) return false
        if (typeof skillToRemove === 'object' && skillToRemove !== null) {
          if (skillToRemove.id && s.id && s.id === skillToRemove.id) return false
          if (skillToRemove.name && s.name && s.name.trim().toLowerCase() === skillToRemove.name.trim().toLowerCase()) return false
        } else if (typeof skillToRemove === 'string') {
          if (s.id === skillToRemove) return false
          if (s.name && s.name.trim().toLowerCase() === skillToRemove.trim().toLowerCase()) return false
        }
        return true
      })
      return {
        ...prev,
        skills: updatedSkills,
      }
    })
  }

  const handleSkillProficiencyChange = (skillToChange, newLevel) => {
    setProfile((prev) => ({
      ...prev,
      skills: (prev.skills || []).map((s) => {
        const matches =
          (typeof skillToChange === 'object' && skillToChange !== null && (s.id === skillToChange.id || (s.name && skillToChange.name && s.name.trim().toLowerCase() === skillToChange.name.trim().toLowerCase()))) ||
          s.id === skillToChange ||
          (s.name && s.name.trim().toLowerCase() === String(skillToChange).trim().toLowerCase())
        return matches ? { ...s, proficiency: newLevel } : s
      }),
    }))
  }

  // Project handlers
  const handleAddProjectSubmit = (e) => {
    e.preventDefault()
    if (!newProject.title.trim()) {
      setToastMessage({ type: 'warning', text: 'Please provide a project title.' })
      return
    }

    const projectToAdd = {
      id: `project-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      title: newProject.title.trim(),
      description: newProject.description.trim() || 'No description provided.',
      technologies: newProject.technologies.trim() || 'General Technologies',
      status: newProject.status || 'Ongoing',
    }

    setProfile((prev) => ({
      ...prev,
      projects: [projectToAdd, ...(prev.projects || [])],
    }))
    setNewProject({
      title: '',
      description: '',
      technologies: '',
      status: 'Ongoing',
    })
    setShowAddProject(false)
    setToastMessage({ type: 'success', text: 'Project added to your portfolio!' })
  }

  const handleRemoveProject = (projectToRemove) => {
    setProfile((prev) => ({
      ...prev,
      projects: (prev.projects || []).filter((p) => {
        if (!p) return false
        if (typeof projectToRemove === 'object' && projectToRemove !== null) {
          if (projectToRemove.id && p.id && p.id === projectToRemove.id) return false
          if (projectToRemove.title && p.title && p.title.trim().toLowerCase() === projectToRemove.title.trim().toLowerCase()) return false
        } else if (typeof projectToRemove === 'string') {
          if (p.id === projectToRemove) return false
          if (p.title && p.title.trim().toLowerCase() === projectToRemove.trim().toLowerCase()) return false
        }
        return true
      }),
    }))
  }

  // Resume mock upload handler
  const handleResumeUpload = (e) => {
    const file = e.target.files?.[0]
    const fileName = file ? file.name : `${(profile.name || 'Student').replace(/\s+/g, '_')}_Resume_2026.pdf`
    const fileSize = file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : '1.2 MB'
    const now = new Date()
    const formattedDate = `${now.getDate()} ${now.toLocaleString('default', { month: 'short' })} ${now.getFullYear()}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`

    setProfile((prev) => ({
      ...prev,
      resume: {
        fileName,
        uploaded: true,
        fileSize,
        uploadedAt: formattedDate,
      },
    }))
    setToastMessage({
      type: 'success',
      text: `Resume "${fileName}" uploaded successfully!`,
    })
  }

  const handleRemoveResume = () => {
    setProfile((prev) => ({
      ...prev,
      resume: {
        fileName: '',
        uploaded: false,
        fileSize: '',
        uploadedAt: '',
      },
    }))
  }

  const handleAssessmentAnswer = (questionId, option) => {
    setAssessmentAnswers((previous) => ({
      ...previous,
      [questionId]: option,
    }))
  }

  // Save profile handler
  const openAssessment = (skill) => {
    const questions = getAssessmentQuestions(skill.name)
    setAssessmentSkill(skill)
    setAssessmentQuestions(questions)
    setAssessmentAnswers({})
    setAssessmentQuestionIndex(0)
    setAssessmentSubmitted(false)
    setAssessmentResult(null)
  }

  const submitAssessment = () => {
    if (!assessmentSkill || assessmentQuestions.length === 0) {
      setToastMessage({
        type: 'warning',
        text: 'No assessment is currently available for this skill.',
      })
      return
    }

    const evaluation = scoreAssessment(assessmentQuestions, assessmentAnswers)
    const proficiency = classifyProficiency(evaluation.percentage)
    const gapReport = skillGapRecommendation(
      assessmentSkill.name,
      assessmentQuestions,
      assessmentAnswers,
    )

    const updatedSkill = {
      ...assessmentSkill,
      verified: true,
      assessmentCompleted: true,
      status: 'verified',
      score: evaluation.score,
      percentage: evaluation.percentage,
      proficiency,
      skillGaps: gapReport.gaps,
      recommendations: gapReport.recommendations,
    }

    const updatedSkills = (profile.skills || []).map((skill) => {
      if (skill?.name?.trim().toLowerCase() === assessmentSkill.name.trim().toLowerCase()) {
        return updatedSkill
      }
      return skill
    })

    const nextProfile = { ...profile, skills: updatedSkills }
    setProfile(nextProfile)
    saveStudentProfile(nextProfile)

    setAssessmentSubmitted(true)
    setAssessmentResult({
      skill: assessmentSkill.name,
      score: evaluation.score,
      total: evaluation.total,
      percentage: evaluation.percentage,
      proficiency,
      skillGaps: gapReport.gaps,
      recommendations: gapReport.recommendations,
      explanation: gapReport.explanation,
    })

    setToastMessage({
      type: 'success',
      text: `SkillBridge verified ${assessmentSkill.name}: ${evaluation.percentage}% ${proficiency}.`,
    })
  }

  const openAssessmentForSkill = (skill, mode = 'assessment') => {
    if (mode === 'result' && skill) {
      setAssessmentSkill(skill)
      setAssessmentQuestions([])
      setAssessmentAnswers({})
      setAssessmentQuestionIndex(0)
      setAssessmentSubmitted(true)
      setAssessmentResult({
        skill: skill.name,
        score: skill.score || 0,
        total: 10,
        percentage: skill.percentage || 0,
        proficiency: skill.proficiency || classifyProficiency(skill.percentage || 0),
        skillGaps: Array.isArray(skill.skillGaps) ? skill.skillGaps : [],
        recommendations: Array.isArray(skill.recommendations) ? skill.recommendations : [],
        explanation: `Your assessment indicates that you have a good understanding of ${skill.name} fundamentals but need improvement in ${Array.isArray(skill.skillGaps) && skill.skillGaps.length ? skill.skillGaps.join(' and ') : 'your foundational skill areas'}.`,
      })
      return
    }

    const questions = getAssessmentQuestions(skill.name)
    setAssessmentSkill(skill)
    setAssessmentQuestions(questions)
    setAssessmentAnswers({})
    setAssessmentQuestionIndex(0)
    setAssessmentSubmitted(false)
    setAssessmentResult(null)
  }

  const handleSaveProfile = () => {
    saveStudentProfile(profile)
    setToastMessage({
      type: 'success',
      text: 'Profile saved successfully! Changes are updated across the portal.',
    })
  }

  // Reset to default
  const handleResetProfile = () => {
    if (window.confirm('Reset profile data to initial demo state?')) {
      const resetData = resetStudentProfile()
      setProfile(resetData)
      setToastMessage({
        type: 'info',
        text: 'Profile reset to default demo values.',
      })
    }
  }

  const currentSkills = Array.isArray(profile?.skills) ? profile.skills : []
  const currentProjects = Array.isArray(profile?.projects) ? profile.projects : []

  return (
    <DashboardLayout roleLabel="Student" navItems={navItems}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl px-5 py-3.5 shadow-2xl border transition-all animate-fade-up ${
            toastMessage.type === 'success'
              ? 'bg-navy-900 border-teal/50 text-white'
              : toastMessage.type === 'warning'
                ? 'bg-amber-900/90 border-amber-500 text-white'
                : 'bg-navy-800 border-white/20 text-white'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-teal" />
          ) : (
            <HelpCircle className="h-5 w-5 text-amber-400" />
          )}
          <p className="text-sm font-medium">{toastMessage.text}</p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link
              to="/dashboard/student"
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Student Dashboard
            </Link>
            <span>/</span>
            <span className="text-slate-700 font-semibold">Student Profile</span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Edit Student Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your skills, coursework, projects, and resume up to date to get matched with the best internships.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleResetProfile}
            title="Reset to default sample data"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <Link
            to="/dashboard/student"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <button
            type="button"
            onClick={handleSaveProfile}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-accent-light transition"
          >
            <Save className="h-4 w-4" />
            Save Profile
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Main Form Column */}
        <div className="space-y-8 lg:col-span-8">
          {/* SECTION 1: Basic Information */}
          <section
            id="basic-info"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    1. Basic Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Your personal and institutional background details
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  sectionStatus.basicComplete
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {sectionStatus.basicComplete ? 'Completed' : 'Incomplete'}
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {/* Student Name */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="student-name"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Student Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={profile.name || ''}
                  onChange={(e) => handleBasicChange('name', e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {/* College / University */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="student-college"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  College / University <span className="text-red-500">*</span>
                </label>
                <input
                  id="student-college"
                  type="text"
                  value={profile.college || ''}
                  onChange={(e) => handleBasicChange('college', e.target.value)}
                  placeholder="e.g. Malaviya National Institute of Technology"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {/* Degree */}
              <div>
                <label
                  htmlFor="student-degree"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Degree <span className="text-red-500">*</span>
                </label>
                <select
                  id="student-degree"
                  value={profile.degree || 'B.Tech'}
                  onChange={(e) => handleBasicChange('degree', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                >
                  {DEGREE_OPTIONS.map((deg) => (
                    <option key={deg} value={deg}>
                      {deg}
                    </option>
                  ))}
                </select>
              </div>

              {/* Branch */}
              <div>
                <label
                  htmlFor="student-branch"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Branch / Specialization <span className="text-red-500">*</span>
                </label>
                <input
                  id="student-branch"
                  type="text"
                  value={profile.branch || ''}
                  onChange={(e) => handleBasicChange('branch', e.target.value)}
                  placeholder="e.g. Computer Science and Engineering"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {/* Year of Study */}
              <div>
                <label
                  htmlFor="student-year"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Year of Study <span className="text-red-500">*</span>
                </label>
                <select
                  id="student-year"
                  value={profile.yearOfStudy || '3rd Year'}
                  onChange={(e) => handleBasicChange('yearOfStudy', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                >
                  {YEAR_OF_STUDY_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="student-email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Institutional / Contact Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="student-email"
                  type="email"
                  value={profile.email || ''}
                  onChange={(e) => handleBasicChange('email', e.target.value)}
                  placeholder="e.g. aarav.mehta@mnit.ac.in"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {/* Location */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="student-location"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Location / City <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="student-location"
                    type="text"
                    value={profile.location || ''}
                    onChange={(e) => handleBasicChange('location', e.target.value)}
                    placeholder="e.g. Jaipur, Rajasthan"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2 & 3: Skills & Skill Proficiency */}
          <section
            id="skills-section"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-accent">
                  <Code2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    2. Skills & Proficiency
                  </h2>
                  <p className="text-xs text-slate-500">
                    Add technical skills and assign proficiency (Beginner, Intermediate, Advanced, Expert)
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  sectionStatus.skillsComplete
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {currentSkills.length} skills listed
              </span>
            </div>

            {/* Skill Assessment Direct Callout */}
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-navy-800 bg-navy-900 p-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-accent shrink-0" />
                <span className="text-xs text-slate-200">
                  Want comprehensive evaluation across 10 categories with diagnostic benchmarks?
                </span>
              </div>
              <Link
                to="/dashboard/student/assessment"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-accent-light shrink-0"
              >
                Open Skill Assessment Matrix →
              </Link>
            </div>

            {/* Quick Suggestions Chips */}
            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                Quick Suggestions (Click to Add):
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTED_SKILLS.map((skillName) => {
                  const isAdded = currentSkills.some(
                    (s) => s?.name && s.name.trim().toLowerCase() === skillName.trim().toLowerCase(),
                  )
                  return (
                    <button
                      key={skillName}
                      type="button"
                      disabled={isAdded}
                      onClick={() => handleAddSkill(skillName, 'Intermediate')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        isAdded
                          ? 'bg-slate-200/70 text-slate-400 cursor-not-allowed'
                          : 'bg-white border border-slate-200 text-navy-900 hover:border-accent hover:text-accent shadow-xs'
                      }`}
                    >
                      {isAdded ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Plus className="h-3 w-3 text-accent" />
                      )}
                      {skillName}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Add Custom Skill Form */}
            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/40 p-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="custom-skill-input"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Add Custom Skill
                </label>
                <input
                  id="custom-skill-input"
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddSkill(newSkillName)
                    }
                  }}
                  placeholder="e.g. Next.js, Docker, Cybersecurity, C++"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div className="w-full sm:w-44">
                <label
                  htmlFor="custom-skill-proficiency"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Proficiency Level
                </label>
                <select
                  id="custom-skill-proficiency"
                  value={newSkillProficiency}
                  onChange={(e) => setNewSkillProficiency(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                >
                  {PROFICIENCY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => handleAddSkill(newSkillName)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 transition"
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </button>
            </div>

            {/* Skills List with Inline Proficiency Selector */}
            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Your Mapped Skills ({currentSkills.length})
              </h3>

              {currentSkills.length === 0 ? (
                <div className="mt-3 rounded-xl border border-slate-200 p-8 text-center text-slate-500">
                  <Code2 className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium">No skills added yet.</p>
                  <p className="text-xs text-slate-400">
                    Add skills from the quick suggestions above or type your own.
                  </p>
                </div>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {currentSkills.map((skill, index) => {
                    const skillKey = skill.id || `skill-item-${index}-${skill.name}`
                    const percent = proficiencyPercent[skill.proficiency] || 50
                    const verified = skill.verified || skill.status === 'verified'
                    const assessmentRequired = !verified
                    return (
                      <div
                        key={skillKey}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-slate-300 transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-sm font-bold text-navy-900">
                              {skill.name}
                            </span>
                            <div className="mt-1 flex items-center gap-2">
                              {verified ? (
                                <>
                                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    ✓ Verified
                                  </span>
                                  <span className="text-[11px] text-slate-500">
                                    {skill.score ?? skill.percentage ?? percent}%
                                  </span>
                                  <span className="text-[11px] text-slate-500">
                                    {skill.proficiency || 'Intermediate'}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                                    Assessment Required
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            title={`Remove ${skill.name}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {verified ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => openAssessmentForSkill(skill, 'result')}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-navy-900 hover:border-accent hover:text-accent"
                            >
                              View Result
                            </button>
                            <button
                              type="button"
                              onClick={() => openAssessmentForSkill(skill, 'result')}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-navy-900 hover:border-accent hover:text-accent"
                            >
                              View Skill Gap
                            </button>
                          </div>
                        ) : (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => openAssessmentForSkill(skill)}
                              className="rounded-lg bg-accent px-3 py-1.5 text-[11px] font-black text-white hover:bg-accent-light"
                            >
                              Take Assessment
                            </button>
                          </div>
                        )}

                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              skill.proficiency === 'Expert'
                                ? 'bg-teal'
                                : skill.proficiency === 'Advanced'
                                  ? 'bg-indigo-600'
                                  : skill.proficiency === 'Intermediate'
                                    ? 'bg-sky-500'
                                    : 'bg-amber-500'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                          <span className="text-[11px] text-slate-500 font-medium">
                            Change level:
                          </span>
                          <div className="flex items-center gap-1">
                            {PROFICIENCY_LEVELS.map((lvl) => (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() =>
                                  handleSkillProficiencyChange(skill, lvl)
                                }
                                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                                  skill.proficiency === lvl
                                    ? 'bg-navy-900 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {lvl[0]}
                                <span className="hidden sm:inline">
                                  {lvl.slice(1)}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

          {/* SECTION 4: Academic Information */}
          <section
            id="academic-section"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal/10 text-teal">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    4. Academic Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Academic grades, expected graduation, and key subjects studied
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  sectionStatus.academicComplete
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {sectionStatus.academicComplete ? 'Completed' : 'Incomplete'}
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {/* CGPA */}
              <div>
                <label
                  htmlFor="student-cgpa"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  CGPA / Grade (out of 10) <span className="text-red-500">*</span>
                </label>
                <input
                  id="student-cgpa"
                  type="text"
                  value={profile.cgpa || ''}
                  onChange={(e) => handleBasicChange('cgpa', e.target.value)}
                  placeholder="e.g. 8.6"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {/* Graduation Year */}
              <div>
                <label
                  htmlFor="student-grad-year"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Expected Graduation Year <span className="text-red-500">*</span>
                </label>
                <input
                  id="student-grad-year"
                  type="text"
                  value={profile.graduationYear || ''}
                  onChange={(e) =>
                    handleBasicChange('graduationYear', e.target.value)
                  }
                  placeholder="e.g. 2027"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {/* Relevant Coursework */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="student-coursework"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Relevant Coursework (Comma-separated) <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="student-coursework"
                  rows={3}
                  value={profile.coursework || ''}
                  onChange={(e) =>
                    handleBasicChange('coursework', e.target.value)
                  }
                  placeholder="e.g. Data Structures, DBMS, Operating Systems, Machine Learning, Computer Networks, Algorithms"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Tip: List core CS and engineering courses to boost automated recruiter matching.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 5: Projects */}
          <section
            id="projects-section"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    5. Projects Portfolio
                  </h2>
                  <p className="text-xs text-slate-500">
                    Showcase key practical projects, tools utilized, and execution status
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProject((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 transition"
              >
                {showAddProject ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {showAddProject ? 'Cancel' : 'Add Project'}
              </button>
            </div>

            {/* Add Project Form Drawer/Card */}
            {showAddProject && (
              <form
                onSubmit={handleAddProjectSubmit}
                className="mt-5 rounded-xl border border-accent/30 bg-accent/5 p-5 animate-fade-up"
              >
                <h3 className="text-sm font-bold text-navy-900">
                  Add New Project
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="proj-title"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Project Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="proj-title"
                      type="text"
                      value={newProject.title}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="e.g. AI-Powered Smart Traffic Optimization"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-navy-900 focus:border-accent focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="proj-tech"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Technologies Used <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="proj-tech"
                      type="text"
                      value={newProject.technologies}
                      onChange={(e) =>
                        setNewProject((p) => ({
                          ...p,
                          technologies: e.target.value,
                        }))
                      }
                      placeholder="e.g. React, Python, OpenCV, Node.js"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-navy-900 focus:border-accent focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="proj-status"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Project Status
                    </label>
                    <select
                      id="proj-status"
                      value={newProject.status}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, status: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-navy-900 focus:border-accent focus:outline-none"
                    >
                      {PROJECT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="proj-desc"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Description & Impact
                    </label>
                    <textarea
                      id="proj-desc"
                      rows={2}
                      value={newProject.description}
                      onChange={(e) =>
                        setNewProject((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Briefly describe what this project does and key problems solved..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-navy-900 focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddProject(false)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white hover:bg-accent-light"
                  >
                    Add to Portfolio
                  </button>
                </div>
              </form>
            )}

            {/* Projects List */}
            <div className="mt-6 space-y-4">
              {currentProjects.length === 0 ? (
                <div className="rounded-xl border border-slate-200 p-8 text-center text-slate-500">
                  <Briefcase className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium">No projects added yet.</p>
                  <p className="text-xs text-slate-400">
                    Click &quot;Add Project&quot; above to list your major academic or personal projects.
                  </p>
                </div>
              ) : (
                currentProjects.map((proj, index) => {
                  const projKey = proj.id || `proj-item-${index}-${proj.title}`
                  return (
                    <article
                      key={projKey}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 shadow-xs transition hover:border-slate-300"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-navy-900 text-base">
                              {proj.title}
                            </h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                proj.status === 'Completed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : proj.status === 'Ongoing'
                                    ? 'bg-sky-100 text-sky-800'
                                    : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {proj.status}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-600">
                            {proj.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveProject(proj)}
                          title="Delete project"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {proj.technologies && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/60 pt-3 text-xs">
                          <span className="font-semibold text-slate-500">
                            Tech Stack:
                          </span>
                          {proj.technologies.split(',').map((tech) => (
                            <span
                              key={tech.trim()}
                              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-navy-900 shadow-xs"
                            >
                              {tech.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  )
                })
              )}
            </div>
          </section>

          {/* SECTION 6: Resume */}
          <section
            id="resume-section"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-teal">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    6. Resume & Documents
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage your verified resume for industry internship applications
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  profile.resume?.uploaded
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {profile.resume?.uploaded ? 'Resume Uploaded' : 'No Resume'}
              </span>
            </div>

            <div className="mt-6">
              {profile.resume?.uploaded ? (
                <div className="rounded-xl border border-teal/30 bg-teal/5 p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal text-white shadow-md">
                        <FileCheck className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-navy-900 text-sm sm:text-base">
                            {profile.resume.fileName || 'Student_Resume.pdf'}
                          </p>
                          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                            Active
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Size: {profile.resume.fileSize || '1.2 MB'} · Uploaded: {profile.resume.uploadedAt || 'Recently'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowResumeModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-teal/40 bg-white px-3.5 py-2 text-xs font-bold text-teal hover:bg-teal/10 transition cursor-pointer"
                      >
                        <FileText className="h-4 w-4" />
                        View Resume
                      </button>

                      <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer transition">
                        <Upload className="h-4 w-4" />
                        Replace
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleResumeUpload}
                          className="hidden"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        className="inline-flex items-center gap-1 rounded-xl p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                        title="Remove resume"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border-2 border-dashed border-slate-300 p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <Upload className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-navy-900">
                    Upload your latest resume
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                    Supported formats: PDF, DOC, DOCX. Recruiters use your resume along with verified skill metrics.
                  </p>
                  <div className="mt-4 flex justify-center gap-3">
                    <label className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-accent-light cursor-pointer transition">
                      <Upload className="h-4 w-4" />
                      Upload Resume
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar Sticky Column: Section Checklist & Save Action */}
        <div className="space-y-6 lg:col-span-4">
          {/* SECTION 7: Profile Completion Card */}
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Profile Strength
                </p>
                <h3 className="text-xl font-black text-navy-900">
                  {sectionStatus.percentage}% Complete
                </h3>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent font-black text-lg">
                {sectionStatus.percentage}%
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  sectionStatus.percentage >= 80
                    ? 'bg-teal'
                    : sectionStatus.percentage >= 50
                      ? 'bg-accent'
                      : 'bg-amber-500'
                }`}
                style={{ width: `${sectionStatus.percentage}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-500">
              {sectionStatus.percentage === 100
                ? '🎉 Excellent! Your profile is 100% complete and verified for top matches.'
                : 'Complete all sections below to maximize your placement and internship opportunities.'}
            </p>

            {/* Checklist of Sections */}
            <div className="mt-6 border-t border-slate-100 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Sections Checklist
              </h4>
              <ul className="mt-3 space-y-2.5 text-xs">
                {sectionStatus.sections.map((sec) => (
                  <li
                    key={sec.id}
                    className="flex items-center justify-between rounded-lg p-2 transition hover:bg-slate-50"
                  >
                    <a
                      href={`#${sec.id}-info`}
                      className="flex items-center gap-2 font-medium text-slate-700 hover:text-navy-900"
                    >
                      {sec.complete ? (
                        <CheckCircle2 className="h-4 w-4 text-teal shrink-0" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-slate-300 shrink-0" />
                      )}
                      <span>{sec.title}</span>
                    </a>
                    <span
                      className={`text-[11px] font-semibold ${
                        sec.complete ? 'text-teal' : 'text-slate-400'
                      }`}
                    >
                      {sec.complete ? 'Done' : `+${sec.weight}%`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* SECTION 8: Save Action & Navigation Card */}
            <div className="mt-6 border-t border-slate-100 pt-5 space-y-3">
              <button
                type="button"
                onClick={handleSaveProfile}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white shadow-md hover:bg-accent-light transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                Save Profile Changes
              </button>

              <button
                type="button"
                onClick={() => {
                  saveStudentProfile(profile)
                  navigate('/dashboard/student')
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50 transition cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Save & Return to Dashboard
              </button>

              {profile.resume?.uploaded && (
                <button
                  type="button"
                  onClick={() => setShowResumeModal(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal/30 bg-teal/5 px-4 py-2.5 text-xs font-bold text-teal hover:bg-teal/10 transition cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  Preview Formatted Resume
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {assessmentSkill && (
        <section className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4">
          <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <div className="text-[11px] font-black uppercase tracking-widest text-accent">
                  SkillBridge Verified Skill Assessment
                </div>
                <h2 className="mt-1 text-xl font-black text-navy-900">
                  {assessmentSkill.name} Skill Assessment
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAssessmentSkill(null)
                  setAssessmentQuestions([])
                  setAssessmentAnswers({})
                  setAssessmentResult(null)
                  setAssessmentSubmitted(false)
                  setAssessmentQuestionIndex(0)
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>

            {!assessmentResult && (
              <div className="px-6 py-5">
                {assessmentQuestions.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5 text-center">
                    <p className="text-sm font-bold text-navy-900">
                      No assessment questions are available for this skill yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAssessmentSkill(null)
                        setAssessmentQuestions([])
                        setAssessmentAnswers({})
                        setAssessmentResult(null)
                        setAssessmentSubmitted(false)
                        setAssessmentQuestionIndex(0)
                      }}
                      className="mt-4 rounded-xl bg-navy-900 px-4 py-2 text-xs font-black text-white hover:bg-navy-800"
                    >
                      Close
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {assessmentQuestions.length} questions
                        </span>
                        <div className="mt-1 h-2 w-52 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-accent" style={{ width: `${((assessmentQuestionIndex + 1) / Math.max(assessmentQuestions.length, 1)) * 100}%` }} />
                        </div>
                      </div>
                      <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-black text-sky-700">
                        Question {Math.min(assessmentQuestionIndex + 1, Math.max(assessmentQuestions.length, 1))} of {assessmentQuestions.length}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
                      <div className="flex items-center justify-between gap-4">
                        <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-black uppercase text-amber-700">
                          {assessmentQuestions[assessmentQuestionIndex].difficulty}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-black uppercase text-slate-600">
                          {assessmentQuestions[assessmentQuestionIndex].topic}
                        </span>
                      </div>
                      <h3 className="mt-4 text-lg font-extrabold text-navy-900">
                        {assessmentQuestions[assessmentQuestionIndex].question}
                      </h3>
                      <div className="mt-4 grid gap-3">
                        {assessmentQuestions[assessmentQuestionIndex].options.map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => handleAssessmentAnswer(assessmentQuestions[assessmentQuestionIndex].id, option)}
                            className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                              assessmentAnswers[assessmentQuestions[assessmentQuestionIndex].id] === option
                                ? 'border-accent bg-accent/10 text-accent'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-accent hover:text-accent'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                      <div className="mt-5 flex items-center justify-between">
                        <button
                          type="button"
                          disabled={assessmentQuestionIndex === 0}
                          onClick={() => setAssessmentQuestionIndex((current) => Math.max(current - 1, 0))}
                          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = assessmentQuestionIndex + 1
                            if (next >= assessmentQuestions.length) {
                              submitAssessment()
                            } else {
                              setAssessmentQuestionIndex(next)
                            }
                          }}
                          className="rounded-xl bg-accent px-4 py-2 text-xs font-black text-white hover:bg-accent-light"
                        >
                          {assessmentQuestionIndex === assessmentQuestions.length - 1 ? 'Submit Assessment' : 'Next'}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {assessmentResult && (
              <div className="px-6 py-5">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                        SkillBridge Verified Skill Assessment
                      </div>
                      <h3 className="mt-1 text-2xl font-black text-navy-900">
                        {assessmentResult.skill} Assessment Result
                      </h3>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-black text-emerald-700">
                      ✓ Verified
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-white bg-white p-3">
                      <span className="text-[11px] font-bold uppercase text-slate-500">Skill</span>
                      <div className="mt-1 font-black text-navy-900">{assessmentResult.skill}</div>
                    </div>
                    <div className="rounded-xl border border-white bg-white p-3">
                      <span className="text-[11px] font-bold uppercase text-slate-500">Score</span>
                      <div className="mt-1 font-black text-navy-900">{assessmentResult.score}</div>
                    </div>
                    <div className="rounded-xl border border-white bg-white p-3">
                      <span className="text-[11px] font-bold uppercase text-slate-500">Percentage</span>
                      <div className="mt-1 font-black text-navy-900">{assessmentResult.percentage}%</div>
                    </div>
                    <div className="rounded-xl border border-white bg-white p-3">
                      <span className="text-[11px] font-bold uppercase text-slate-500">Proficiency</span>
                      <div className="mt-1 font-black text-navy-900">{assessmentResult.proficiency}</div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
                    <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                      AI Skill Gap Analysis
                    </div>
                    <div className="mt-3">
                      <div className="text-sm font-black text-navy-900">Skill Gaps Detected</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(assessmentResult.skillGaps || []).length > 0 ? (
                          assessmentResult.skillGaps.map((gap) => (
                            <span key={gap} className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700 border border-amber-200">{gap}</span>
                          ))
                        ) : (
                          <span className="text-[11px] font-medium text-slate-500">No major gaps detected.</span>
                        )}
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="text-sm font-black text-navy-900">Recommended Learning Areas</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(assessmentResult.recommendations || []).map((rec, i) => (
                          <span key={rec} className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-700 border border-sky-200">{i + 1}. {rec}</span>
                        ))}
                      </div>
                    </div>
                    <p className="mt-4 text-sm font-medium text-slate-600">
                      {assessmentResult.explanation}
                    </p>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setAssessmentSkill(null)
                        setAssessmentQuestions([])
                        setAssessmentAnswers({})
                        setAssessmentResult(null)
                        setAssessmentSubmitted(false)
                        setAssessmentQuestionIndex(0)
                      }}
                      className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-black text-white hover:bg-navy-800"
                    >
                      Close Result
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Resume Document Viewer Modal */}
      <ResumeModal
        isOpen={showResumeModal}
        onClose={() => setShowResumeModal(false)}
        profile={profile}
      />
    </DashboardLayout>
  )
}
