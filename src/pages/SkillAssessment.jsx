import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Binary,
  BrainCircuit,
  Briefcase,
  Check,
  CheckCircle2,
  Cloud,
  Code,
  Cpu,
  Database,
  Download,
  Flame,
  HelpCircle,
  Layers,
  Layout,
  Lightbulb,
  MessageSquare,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Server,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react'
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import {
  DIAGNOSTIC_QUESTIONS,
  PROFICIENCY_LEVELS,
  PROFICIENCY_META,
  SKILL_CATEGORIES,
  TARGET_ROLES,
} from '../data/skillAssessmentTaxonomy.js'
import {
  analyzeSkillDistribution,
  calculateCategoryScores,
  calculateOverallCompetency,
  loadStudentAssessment,
  resetStudentAssessment,
  saveStudentAssessment,
  syncProfileToAssessment,
} from '../utils/skillAssessmentStorage.js'
import { loadStudentProfile } from '../utils/studentProfileStorage.js'

const categoryIconMap = {
  programming: Code,
  dsa: Binary,
  database: Database,
  'web-development': Layout,
  'backend-development': Server,
  'cloud-devops': Cloud,
  'ai-ml': Cpu,
  communication: MessageSquare,
  'problem-solving': Lightbulb,
  'professional-skills': Briefcase,
}

const navItems = [
  { to: '/dashboard/student', label: '← Dashboard' },
  { to: '/dashboard/student/profile', label: 'Student Profile' },
  { href: '#assessment-top', label: 'Skill Assessment ✨', active: true },
  { href: '#summary-section', label: 'Skill Summary & Charts' },
  { href: '#role-matching', label: 'Role Readiness' },
]

export default function SkillAssessment() {
  const [profile, setProfile] = useState(() => loadStudentProfile())
  const [assessment, setAssessment] = useState(() => loadStudentAssessment('student-001'))
  const [activeTab, setActiveTab] = useState('matrix') // 'matrix' | 'probes' | 'summary'
  const [selectedCategory, setSelectedCategory] = useState('programming')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTargetRole, setSelectedTargetRole] = useState(
    assessment?.targetRoleId || 'full-stack-sde',
  )
  const [toastMessage, setToastMessage] = useState(null)
  const [showGapModal, setShowGapModal] = useState(false)
  const [showAddCustomModal, setShowAddCustomModal] = useState(false)
  const [customSkillName, setCustomSkillName] = useState('')
  const [customSkillProficiency, setCustomSkillProficiency] = useState('Intermediate')
  const [customSkillCategory, setCustomSkillCategory] = useState('programming')

  // Diagnostic Quiz State
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState({})

  // Clear toast automatically
  useEffect(() => {
    if (toastMessage) {
      const t = setTimeout(() => setToastMessage(null), 4000)
      return () => clearTimeout(t)
    }
  }, [toastMessage])

  // Sync state if external profile updates happen
  useEffect(() => {
    const handleProfileUpdate = () => {
      setProfile(loadStudentProfile())
    }
    const handleAssessmentUpdate = (e) => {
      if (e?.detail) {
        setAssessment(e.detail)
        if (e.detail.targetRoleId) {
          setSelectedTargetRole(e.detail.targetRoleId)
        }
      }
    }
    window.addEventListener('student-profile-updated', handleProfileUpdate)
    window.addEventListener('student-assessment-updated', handleAssessmentUpdate)
    return () => {
      window.removeEventListener('student-profile-updated', handleProfileUpdate)
      window.removeEventListener('student-assessment-updated', handleAssessmentUpdate)
    }
  }, [])

  useEffect(() => {
    if (assessment?.targetRoleId) {
      setSelectedTargetRole(assessment.targetRoleId)
    }
  }, [assessment?.targetRoleId])

  // Analytical metrics
  const assessedSkills = useMemo(() => assessment.assessedSkills || [], [assessment.assessedSkills])
  const overallScore = useMemo(() => calculateOverallCompetency(assessedSkills), [assessedSkills])
  const categoryScores = useMemo(() => calculateCategoryScores(assessedSkills), [assessedSkills])
  const { totalAssessed, distribution, strengths, growthAreas } = useMemo(
    () => analyzeSkillDistribution(assessedSkills),
    [assessedSkills],
  )

  // Radar chart data formatted for Recharts
  const radarData = useMemo(() => {
    return SKILL_CATEGORIES.map((cat) => {
      const item = categoryScores[cat.id] || {}
      return {
        category: cat.name.split(' ')[0],
        fullName: cat.name,
        score: item.score || 0,
        fullMark: 100,
      }
    })
  }, [categoryScores])

  // Distribution chart data
  const distributionChartData = useMemo(() => {
    return [
      { name: 'Beginner', count: distribution.Beginner, color: '#f59e0b' },
      { name: 'Intermediate', count: distribution.Intermediate, color: '#0ea5e9' },
      { name: 'Advanced', count: distribution.Advanced, color: '#6366f1' },
      { name: 'Expert', count: distribution.Expert, color: '#0f9d8e' },
    ]
  }, [distribution])

  // Target role matching calculation
  const targetRole = useMemo(() => {
    return TARGET_ROLES.find((r) => r.id === selectedTargetRole) || TARGET_ROLES[0]
  }, [selectedTargetRole])

  const targetRoleMatch = useMemo(() => {
    if (!targetRole) return { matchPercent: 0, matched: [], missing: [] }
    let matchedCount = 0
    const matched = []
    const missing = []

    targetRole.requiredSkills.forEach((req) => {
      const studentSkill = assessedSkills.find(
        (s) => s.name.toLowerCase() === req.name.toLowerCase(),
      )
      const currentLevelIndex = studentSkill
        ? PROFICIENCY_LEVELS.indexOf(studentSkill.proficiency)
        : -1
      const requiredLevelIndex = PROFICIENCY_LEVELS.indexOf(req.requiredLevel)

      if (studentSkill && currentLevelIndex >= requiredLevelIndex) {
        matchedCount += 1
        matched.push({ ...req, currentProficiency: studentSkill.proficiency, status: 'Met' })
      } else {
        missing.push({
          ...req,
          currentProficiency: studentSkill?.proficiency || 'Unassessed',
          status: studentSkill ? 'Level Deficit' : 'Missing',
        })
      }
    })

    const matchPercent = Math.round((matchedCount / targetRole.requiredSkills.length) * 100)
    return { matchPercent, matched, missing }
  }, [targetRole, assessedSkills])

  // Skill Handlers
  const handleProficiencyChange = (skillItem, level) => {
    setAssessment((prev) => {
      const currentList = prev.assessedSkills || []
      const existingIndex = currentList.findIndex(
        (s) =>
          s.id === skillItem.id ||
          s.name.toLowerCase() === skillItem.name.toLowerCase(),
      )

      let updatedList
      if (existingIndex >= 0) {
        updatedList = currentList.map((s, idx) =>
          idx === existingIndex
            ? {
                ...s,
                proficiency: level,
                confidenceRating: PROFICIENCY_META[level]?.level || 2,
              }
            : s,
        )
      } else {
        const newSkill = {
          id: skillItem.id || `skill-${Date.now()}`,
          name: skillItem.name,
          category: skillItem.category || selectedCategory,
          proficiency: level,
          verified: false,
          confidenceRating: PROFICIENCY_META[level]?.level || 2,
          checklist: ['Self Assessed'],
        }
        updatedList = [...currentList, newSkill]
      }

      const updatedAssessment = { ...prev, assessedSkills: updatedList }
      saveStudentAssessment(updatedAssessment, 'student-001')
      return updatedAssessment
    })
  }

  const handleToggleChecklist = (skillName, criterion) => {
    setAssessment((prev) => {
      const currentList = prev.assessedSkills || []
      const updatedList = currentList.map((s) => {
        if (s.name.toLowerCase() === skillName.toLowerCase()) {
          const list = s.checklist || []
          const exists = list.includes(criterion)
          const newList = exists ? list.filter((c) => c !== criterion) : [...list, criterion]
          return {
            ...s,
            checklist: newList,
            verified: newList.length >= 2,
          }
        }
        return s
      })

      const updated = { ...prev, assessedSkills: updatedList }
      saveStudentAssessment(updated, 'student-001')
      return updated
    })
  }

  const handleRemoveAssessedSkill = (skillItem) => {
    setAssessment((prev) => {
      const currentList = prev.assessedSkills || []
      const updatedList = currentList.filter(
        (s) =>
          s.id !== skillItem.id &&
          s.name.toLowerCase() !== skillItem.name.toLowerCase(),
      )
      const updated = { ...prev, assessedSkills: updatedList }
      saveStudentAssessment(updated, 'student-001')
      return updated
    })
    setToastMessage({
      type: 'info',
      text: `Removed "${skillItem.name}" from assessment mapping.`,
    })
  }

  const handleAddCustomSkillSubmit = (e) => {
    e.preventDefault()
    const trimmed = customSkillName.trim()
    if (!trimmed) return

    const exists = assessedSkills.some(
      (s) => s.name.toLowerCase() === trimmed.toLowerCase(),
    )
    if (exists) {
      setToastMessage({
        type: 'warning',
        text: `"${trimmed}" is already in your assessed skills.`,
      })
      return
    }

    const newSkill = {
      id: `custom-${Date.now()}-${encodeURIComponent(trimmed.toLowerCase())}`,
      name: trimmed,
      category: customSkillCategory,
      proficiency: customSkillProficiency,
      verified: true,
      confidenceRating: PROFICIENCY_META[customSkillProficiency]?.level || 2,
      checklist: ['Custom Skill Entry', 'Self Verified'],
    }

    setAssessment((prev) => {
      const updated = {
        ...prev,
        assessedSkills: [...(prev.assessedSkills || []), newSkill],
      }
      saveStudentAssessment(updated, 'student-001')
      return updated
    })

    setCustomSkillName('')
    setShowAddCustomModal(false)
    setToastMessage({
      type: 'success',
      text: `Custom skill "${trimmed}" added to ${customSkillCategory}.`,
    })
  }

  const handleTargetRoleChange = (roleId) => {
    setSelectedTargetRole(roleId)
    setAssessment((prev) => {
      const updated = {
        ...prev,
        targetRoleId: roleId,
      }
      saveStudentAssessment(updated, 'student-001')
      return updated
    })
  }

  const handleSaveAssessment = () => {
    saveStudentAssessment(assessment, 'student-001')
    setToastMessage({
      type: 'success',
      text: 'Assessment data saved securely to local storage.',
    })
  }

  const handleSyncToProfile = () => {
    const updated = syncProfileToAssessment(assessment, 'student-001')
    if (updated) {
      setAssessment(updated)
      setToastMessage({
        type: 'success',
        text: `Imported ${updated.assessedSkills.length} profile skills into Skill Assessment.`,
      })
    }
  }

  const handleResetAssessment = () => {
    if (window.confirm('Reset assessment to initial benchmark defaults?')) {
      const fresh = resetStudentAssessment('student-001')
      setAssessment(fresh)
      setToastMessage({
        type: 'info',
        text: 'Assessment reset to standard baseline.',
      })
    }
  }

  const handleExportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(
        JSON.stringify(
          {
            student: profile.name,
            college: profile.college,
            assessmentDate: new Date().toISOString(),
            overallCompetencyScore: overallScore,
            targetRole: targetRole.title,
            categoryScores,
            skillsAssessed: assessedSkills,
          },
          null,
          2,
        ),
      )
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute('href', dataStr)
    downloadAnchor.setAttribute('download', `skill_assessment_${profile.name.replace(/\s+/g, '_')}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
    setToastMessage({
      type: 'success',
      text: 'Skill assessment JSON report exported successfully.',
    })
  }

  // Diagnostic quiz handler
  const handleSelectQuizOption = (questionId, optionIndex) => {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  const handleSubmitQuizQuestion = (questionId) => {
    setQuizSubmitted((prev) => ({ ...prev, [questionId]: true }))
  }

  // Filter skills in category or search
  const currentCategoryObj = useMemo(() => {
    return SKILL_CATEGORIES.find((c) => c.id === selectedCategory) || SKILL_CATEGORIES[0]
  }, [selectedCategory])

  const filteredTaxonomySkills = useMemo(() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const list = []
      SKILL_CATEGORIES.forEach((cat) => {
        cat.skills.forEach((s) => {
          if (s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)) {
            list.push({ ...s, categoryName: cat.name })
          }
        })
      })
      return list
    }
    return currentCategoryObj.skills
  }, [searchQuery, currentCategoryObj])

  return (
    <DashboardLayout roleLabel="Student" navItems={navItems}>
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-md transition-all animate-fade-up ${
            toastMessage.type === 'success'
              ? 'border-teal/30 bg-emerald-950/90 text-emerald-100'
              : toastMessage.type === 'warning'
                ? 'border-amber-500/30 bg-amber-950/90 text-amber-100'
                : 'border-slate-700 bg-navy-900/95 text-slate-100'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-teal" />
          ) : (
            <Sparkles className="h-5 w-5 text-accent" />
          )}
          <span className="text-sm font-medium">{toastMessage.text}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Container */}
      <div id="assessment-top" className="mx-auto max-w-7xl space-y-6">
        {/* Header Navigation & Student Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
              <Sparkles className="h-4 w-4" />
              SIH Core Module 2 · Skill Assessment & Mapping
            </div>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Skill Assessment & Competency Mapping
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-600">
              Evaluate technical capabilities across 10 structured domains, assign benchmark
              proficiencies, and calibrate your verified skill profile for AI skill-gap analysis.
            </p>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetAssessment}
              title="Reset assessment to standard baseline"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-xs hover:border-red-300 hover:text-red-600 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleSyncToProfile}
              title="Push evaluated skills directly into your main profile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-navy-900 shadow-xs hover:border-teal hover:text-teal transition"
            >
              <RefreshCw className="h-3.5 w-3.5 text-teal" />
              Sync with Profile
            </button>
            <button
              type="button"
              onClick={handleSaveAssessment}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-navy-800 transition"
            >
              <Save className="h-3.5 w-3.5 text-accent" />
              Save Assessment
            </button>
          </div>
        </div>

        {/* Overview KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Overall Competency Index */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Competency Index
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-accent">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy-900">{overallScore}</span>
              <span className="text-xs font-bold text-slate-400">/ 100</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${overallScore}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              {overallScore >= 75 ? '🔥 Placement Ready' : 'Developing domain maturity'}
            </p>
          </div>

          {/* Card 2: Assessed Skills Count */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Assessed Skills
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal">
                <Award className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy-900">{totalAssessed}</span>
              <span className="text-xs font-bold text-slate-400">mapped</span>
            </div>
            <div className="mt-2 flex gap-1 text-[11px]">
              <span className="font-semibold text-emerald-600">{distribution.Expert} Expert</span>
              <span className="text-slate-300">·</span>
              <span className="font-semibold text-indigo-600">{distribution.Advanced} Adv</span>
              <span className="text-slate-300">·</span>
              <span className="font-semibold text-sky-600">{distribution.Intermediate} Inter</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Across 10 structured domains</p>
          </div>

          {/* Card 3: Strongest Skills */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Core Strengths
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Zap className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-indigo-900">{strengths.length}</span>
              <span className="text-xs font-bold text-slate-400">high mastery</span>
            </div>
            <p className="mt-2 truncate text-[11px] font-medium text-slate-600">
              {strengths.slice(0, 3).map((s) => s.name).join(', ') || 'Evaluating strengths...'}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Advanced & Expert rated</p>
          </div>

          {/* Card 4: Target Role Readiness */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Target Role Match
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <Target className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy-900">{targetRoleMatch.matchPercent}%</span>
              <span className="text-xs font-bold text-slate-400">aligned</span>
            </div>
            <p className="mt-2 truncate text-[11px] font-bold text-navy-900">
              {targetRole.title}
            </p>
            <p className="mt-1 text-[11px] text-teal font-semibold">
              {targetRoleMatch.matched.length} of {targetRole.requiredSkills.length} benchmark requirements met
            </p>
          </div>
        </div>

        {/* Primary View Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex rounded-xl bg-slate-200/80 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeTab === 'matrix'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <Layers className="h-4 w-4 text-accent" />
              1. Skill Assessment Matrix
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('probes')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeTab === 'probes'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <HelpCircle className="h-4 w-4 text-teal" />
              2. Diagnostic Probes & Calibration
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeTab === 'summary'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <BrainCircuit className="h-4 w-4 text-indigo-600" />
              3. Skill Summary & Intelligence
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddCustomModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-navy-900 shadow-xs hover:border-accent hover:text-accent transition"
            >
              <Plus className="h-3.5 w-3.5 text-accent" />
              Add Custom Skill
            </button>
            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-navy-900 transition"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              Export
            </button>
          </div>
        </div>

        {/* TAB 1: ASSESSMENT MATRIX */}
        {activeTab === 'matrix' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Category Selector Sidebar (4 Cols) */}
            <div className="space-y-3 lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-sm font-bold text-navy-900">Skill Categories (10)</h2>
                  <span className="text-[11px] font-semibold text-slate-400">Domain Breakdown</span>
                </div>

                {/* Quick Search */}
                <div className="relative mt-3">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any skill across 10 domains..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-accent focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Category List */}
                <div className="mt-3 space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
                  {SKILL_CATEGORIES.map((cat) => {
                    const IconComponent = categoryIconMap[cat.id] || Code
                    const isSelected = selectedCategory === cat.id && !searchQuery
                    const stats = categoryScores[cat.id] || {}
                    const count = stats.assessedCount || 0
                    const total = stats.totalAvailable || cat.skills.length

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.id)
                          setSearchQuery('')
                        }}
                        className={`w-full text-left rounded-xl p-3 transition flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-navy-900 text-white shadow-md'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              isSelected ? 'bg-white/10 text-accent' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <IconComponent className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-navy-900'}`}>
                              {cat.name}
                            </p>
                            <p className={`text-[10px] truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                              {cat.shortDescription}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0">
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : count > 0
                                  ? 'bg-teal/10 text-teal'
                                  : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {count}/{total}
                          </span>
                          {count > 0 && (
                            <span className={`text-[9px] font-medium mt-0.5 ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                              {stats.score}% score
                            </span>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Benchmark Reference Guide */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Proficiency Benchmark Rubric
                </p>
                <div className="mt-3 space-y-2 text-xs">
                  {PROFICIENCY_LEVELS.map((lvl) => {
                    const meta = PROFICIENCY_META[lvl]
                    return (
                      <div key={lvl} className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5">
                        <div className="flex items-center justify-between">
                          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}>
                            {meta.label} ({meta.percent}%)
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">{meta.tagline}</span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-600">{meta.description}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Category Skill Assessment Workspace (8 Cols) */}
            <div className="space-y-4 lg:col-span-8">
              {/* Category Active Header */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-accent">
                      {(() => {
                        const Icon = categoryIconMap[currentCategoryObj.id] || Code
                        return <Icon className="h-6 w-6" />
                      })()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-navy-900">
                          {searchQuery ? `Search Results: "${searchQuery}"` : currentCategoryObj.name}
                        </h2>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                          {filteredTaxonomySkills.length} skills
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {searchQuery
                          ? 'Showing all matching skills across all 10 domain taxonomies'
                          : currentCategoryObj.shortDescription}
                      </p>
                    </div>
                  </div>

                  {!searchQuery && (
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2 border border-slate-100">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-400">Category Mastery</p>
                        <p className="text-sm font-black text-navy-900">
                          {categoryScores[currentCategoryObj.id]?.score || 0}%
                        </p>
                      </div>
                      <div className="h-8 w-12">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 mt-3">
                          <div
                            className="h-full rounded-full bg-teal transition-all"
                            style={{
                              width: `${categoryScores[currentCategoryObj.id]?.score || 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Skills List */}
              <div className="space-y-4">
                {filteredTaxonomySkills.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                    <Search className="mx-auto h-10 w-10 text-slate-300" />
                    <p className="mt-3 text-sm font-bold text-navy-900">No matching skills found</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try searching with different keywords or add a custom skill below.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAddCustomModal(true)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
                    >
                      <Plus className="h-4 w-4" />
                      Add Custom Skill
                    </button>
                  </div>
                ) : (
                  filteredTaxonomySkills.map((skill) => {
                    const assessed = assessedSkills.find(
                      (s) =>
                        s.id === skill.id ||
                        s.name.toLowerCase() === skill.name.toLowerCase(),
                    )
                    const activeProficiency = assessed?.proficiency || null
                    const isAssessed = Boolean(activeProficiency)
                    const meta = activeProficiency ? PROFICIENCY_META[activeProficiency] : null

                    return (
                      <div
                        key={skill.id || skill.name}
                        className={`rounded-2xl border bg-white p-5 shadow-xs transition-all ${
                          isAssessed
                            ? 'border-slate-300 ring-1 ring-slate-900/5'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-navy-900">{skill.name}</h3>
                              {skill.industryDemand && (
                                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200/60">
                                  {skill.industryDemand} Demand
                                </span>
                              )}
                              {skill.categoryName && (
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                  {skill.categoryName}
                                </span>
                              )}
                              {assessed?.verified && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-teal border border-teal/20">
                                  <Check className="h-3 w-3" />
                                  Verified
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                              {skill.description}
                            </p>
                          </div>

                          {isAssessed && (
                            <button
                              type="button"
                              onClick={() => handleRemoveAssessedSkill(skill)}
                              title="Clear assessment for this skill"
                              className="self-end sm:self-start rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        {/* Interactive 4-Level Proficiency Selector */}
                        <div className="mt-4 border-t border-slate-100 pt-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              Indicate Proficiency Level:
                            </span>
                            {meta && (
                              <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}>
                                {meta.label} ({meta.percent}%)
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {PROFICIENCY_LEVELS.map((lvl) => {
                              const levelMeta = PROFICIENCY_META[lvl]
                              const isCurrent = activeProficiency === lvl
                              return (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => handleProficiencyChange(skill, lvl)}
                                  className={`group relative rounded-xl border p-2.5 text-left transition ${
                                    isCurrent
                                      ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                                      : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white text-navy-900'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold">{lvl}</span>
                                    <span
                                      className={`text-[10px] font-bold ${
                                        isCurrent ? 'text-accent' : 'text-slate-400'
                                      }`}
                                    >
                                      {levelMeta.percent}%
                                    </span>
                                  </div>
                                  <p
                                    className={`mt-1 text-[10px] leading-tight line-clamp-2 ${
                                      isCurrent ? 'text-slate-300' : 'text-slate-500'
                                    }`}
                                  >
                                    {levelMeta.tagline}
                                  </p>
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {/* Confidence & Evidence Checklist Probes */}
                        {isAssessed && (
                          <div className="mt-3 rounded-xl bg-slate-50 p-3 border border-slate-100">
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                              <span className="flex items-center gap-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-accent" />
                                Practical Verification Checkpoints:
                              </span>
                              <span className="text-[10px] text-slate-400">
                                Check items to strengthen profile trust
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {[
                                'Hands-on Projects Built',
                                'Used in Hackathons / Production',
                                'Able to Debug & Optimize',
                                'Peer Code Reviews & Mentoring',
                              ].map((checkItem) => {
                                const isChecked = (assessed?.checklist || []).includes(checkItem)
                                return (
                                  <button
                                    key={checkItem}
                                    type="button"
                                    onClick={() => handleToggleChecklist(skill.name, checkItem)}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                                      isChecked
                                        ? 'bg-teal/15 text-teal border border-teal/30 font-bold'
                                        : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                                    }`}
                                  >
                                    <div
                                      className={`flex h-3.5 w-3.5 items-center justify-center rounded ${
                                        isChecked ? 'bg-teal text-white' : 'border border-slate-300'
                                      }`}
                                    >
                                      {isChecked && <Check className="h-2.5 w-2.5" />}
                                    </div>
                                    {checkItem}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>

              {/* Bottom Quick Action Banner */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-navy-800 bg-navy-900 p-6 text-white shadow-md">
                <div>
                  <h3 className="text-base font-bold text-white">Finished mapping this category?</h3>
                  <p className="mt-1 text-xs text-slate-300">
                    Review your AI-generated skill summary or proceed to diagnostic validation questions.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('summary')}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-accent-light transition"
                  >
                    View Skill Summary <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DIAGNOSTIC PROBES & CALIBRATION */}
        {activeTab === 'probes' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    Diagnostic Skill Probes & Knowledge Calibration
                  </h2>
                  <p className="text-xs text-slate-500">
                    Answer quick technical probes to calibrate your self-rated proficiency against industry benchmark expectations.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {DIAGNOSTIC_QUESTIONS.map((q, qIndex) => {
                const selectedOption = quizAnswers[q.id]
                const isSubmitted = quizSubmitted[q.id]
                const isCorrect = isSubmitted && selectedOption === q.correctIndex

                return (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Probe #{qIndex + 1} · {q.category}
                        </span>
                        {isSubmitted && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              isCorrect
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {isCorrect ? '✓ Calibrated Correct' : '✕ Review Needed'}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 text-sm font-bold text-navy-900 leading-snug">
                        {q.question}
                      </h3>

                      {/* Options */}
                      <div className="mt-4 space-y-2">
                        {q.options.map((opt, optIndex) => {
                          const isOptionSelected = selectedOption === optIndex
                          let optionClass = 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'

                          if (isSubmitted) {
                            if (optIndex === q.correctIndex) {
                              optionClass = 'border-teal bg-emerald-50 text-teal font-semibold'
                            } else if (isOptionSelected) {
                              optionClass = 'border-rose-300 bg-rose-50 text-rose-700 font-semibold'
                            }
                          } else if (isOptionSelected) {
                            optionClass = 'border-accent bg-orange-50 text-accent font-semibold'
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={isSubmitted}
                              onClick={() => handleSelectQuizOption(q.id, optIndex)}
                              className={`w-full rounded-xl border p-2.5 text-left text-xs transition flex items-center justify-between ${optionClass}`}
                            >
                              <span>{opt}</span>
                              {isSubmitted && optIndex === q.correctIndex && (
                                <Check className="h-4 w-4 text-teal shrink-0 ml-2" />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      {!isSubmitted ? (
                        <button
                          type="button"
                          disabled={selectedOption === undefined}
                          onClick={() => handleSubmitQuizQuestion(q.id)}
                          className="w-full rounded-xl bg-navy-900 py-2 text-xs font-bold text-white transition hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Check Answer & Calibrate
                        </button>
                      ) : (
                        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                          <p className="font-bold text-navy-900">Explanation:</p>
                          <p className="mt-0.5 text-[11px] leading-relaxed">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* TAB 3: SKILL SUMMARY & INTELLIGENCE */}
        {activeTab === 'summary' && (
          <div id="summary-section" className="space-y-6">
            {/* Visual Analytics Grid: Radar Chart + Distribution Bar Chart */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Radar Chart (7 Cols) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-navy-900">
                      Domain Competency Radar
                    </h2>
                    <p className="text-xs text-slate-500">
                      Balance across all 10 technical and professional domains
                    </p>
                  </div>
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-bold text-accent">
                    {overallScore}/100 Index
                  </span>
                </div>

                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} outerRadius="75%">
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis
                        dataKey="category"
                        tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 9 }} />
                      <Radar
                        name="Skill Competency"
                        dataKey="score"
                        stroke="#0f9d8e"
                        fill="#0f9d8e"
                        fillOpacity={0.4}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-5 text-center">
                  {SKILL_CATEGORIES.slice(0, 5).map((cat) => (
                    <div key={cat.id} className="rounded-lg bg-slate-50 p-2">
                      <p className="text-[10px] font-bold text-slate-500 truncate">{cat.name.split(' ')[0]}</p>
                      <p className="text-xs font-black text-navy-900">
                        {categoryScores[cat.id]?.score || 0}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skill Proficiency Distribution (5 Cols) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
                <div>
                  <h2 className="text-base font-bold text-navy-900">
                    Proficiency Distribution
                  </h2>
                  <p className="text-xs text-slate-500">
                    Breakdown of {totalAssessed} mapped capabilities
                  </p>
                </div>

                <div className="mt-4 h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distributionChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }}
                        width={90}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                        {distributionChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2 border-t border-slate-100 pt-3 text-center">
                  <div>
                    <p className="text-[10px] font-bold text-amber-600">Beginner</p>
                    <p className="text-sm font-black text-navy-900">{distribution.Beginner}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-sky-600">Intermediate</p>
                    <p className="text-sm font-black text-navy-900">{distribution.Intermediate}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-indigo-600">Advanced</p>
                    <p className="text-sm font-black text-navy-900">{distribution.Advanced}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-teal">Expert</p>
                    <p className="text-sm font-black text-navy-900">{distribution.Expert}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Strengths & Growth Areas Row */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Strongest Skills */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-indigo-700">
                  <Flame className="h-5 w-5 text-accent" />
                  <h3 className="text-base font-bold text-navy-900">
                    Strongest Skills & Superpowers ({strengths.length})
                  </h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  High proficiency skills giving you competitive advantage in campus drives
                </p>

                <div className="mt-4 space-y-2.5">
                  {strengths.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No advanced/expert skills identified yet.</p>
                  ) : (
                    strengths.map((skill) => (
                      <div
                        key={skill.id || skill.name}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs">
                            ★
                          </div>
                          <div>
                            <p className="text-xs font-bold text-navy-900">{skill.name}</p>
                            <p className="text-[10px] text-slate-500 capitalize">{skill.category}</p>
                          </div>
                        </div>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                            PROFICIENCY_META[skill.proficiency]?.badgeClass
                          }`}
                        >
                          {skill.proficiency}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Skills Needing Improvement / Focus Areas */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-amber-700">
                  <Target className="h-5 w-5 text-amber-500" />
                  <h3 className="text-base font-bold text-navy-900">
                    Growth Focus Areas & Skill Gaps ({growthAreas.length})
                  </h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Beginner rated skills recommended for fast upskilling to unlock internships
                </p>

                <div className="mt-4 space-y-2.5">
                  {growthAreas.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">All evaluated skills are intermediate or higher!</p>
                  ) : (
                    growthAreas.map((skill) => (
                      <div
                        key={skill.id || skill.name}
                        className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/40 p-3"
                      >
                        <div>
                          <p className="text-xs font-bold text-navy-900">{skill.name}</p>
                          <p className="text-[10px] text-amber-700 font-medium">Recommended: Upgrade to Intermediate</p>
                        </div>
                        <span className="rounded-md border border-amber-200 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          Beginner (25%)
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Target Role Readiness Preview */}
            <div id="role-matching" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-navy-900">
                    Target Role Readiness Benchmark
                  </h3>
                  <p className="text-xs text-slate-500">
                    Compare your structured skill assessment directly against industry hiring rubrics
                  </p>
                </div>

                {/* Role Dropdown */}
                <select
                  value={selectedTargetRole}
                  onChange={(e) => handleTargetRoleChange(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-navy-900 shadow-xs focus:border-accent focus:outline-none"
                >
                  {TARGET_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-navy-900">{targetRole.title}</span>
                    <p className="text-[11px] text-slate-500">{targetRole.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-500">Alignment Score:</span>
                    <span className="text-lg font-black text-teal">
                      {targetRoleMatch.matchPercent}%
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {targetRole.requiredSkills.map((req) => {
                    const studentSkill = assessedSkills.find(
                      (s) => s.name.toLowerCase() === req.name.toLowerCase(),
                    )
                    const isMet =
                      studentSkill &&
                      PROFICIENCY_LEVELS.indexOf(studentSkill.proficiency) >=
                        PROFICIENCY_LEVELS.indexOf(req.requiredLevel)

                    return (
                      <div
                        key={req.name}
                        className={`rounded-xl border p-2.5 text-xs ${
                          isMet
                            ? 'border-emerald-200 bg-emerald-50/50 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{req.name}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                              isMet ? 'bg-teal text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            Req: {req.requiredLevel}
                          </span>
                        </div>
                        <p className="mt-1 text-[10px] text-slate-500">
                          Current: <strong className="text-navy-900">{studentSkill?.proficiency || 'Unassessed'}</strong>
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* CALL TO ACTION BANNER: "Analyze My Skill Gap" */}
            <div className="relative overflow-hidden rounded-3xl border border-navy-800 bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-8 text-white shadow-xl">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 left-10 h-64 w-64 rounded-full bg-teal/20 blur-3xl" />

              <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-accent-light">
                    <BrainCircuit className="h-3.5 w-3.5" />
                    Next SIH Step: AI Skill-Gap Engine
                  </span>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Ready for AI-Driven Gap Analysis?
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    Your {assessedSkills.length} assessed skills are structured into our standardized
                    taxonomy. Next, our AI engine computes your custom curriculum delta against live
                    industry job requisitions.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowGapModal(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-accent-light hover:scale-102 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    Analyze My Skill Gap
                  </button>
                  <Link
                    to="/dashboard/student/profile"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition"
                  >
                    View Student Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: "Analyze My Skill Gap" Preview Modal */}
      {showGapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm animate-fade-up">
          <div className="relative max-w-xl w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setShowGapModal(false)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-accent">
                <BrainCircuit className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-accent">
                  SkillBridge AI Intelligence Pipeline
                </span>
                <h3 className="text-xl font-extrabold text-navy-900">
                  AI Skill-Gap Analysis Engine
                </h3>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-600 leading-relaxed">
              Your assessment data for <strong>{profile.name}</strong> ({assessedSkills.length} skills mapped across 10 categories) has been structured and validated for the upcoming <strong>AI Skill-Gap Analysis</strong> module.
            </p>

            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                Analysis Readiness Payload:
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Target Role</span>
                  <p className="font-bold text-navy-900">{targetRole.title}</p>
                </div>
                <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Overall Competency</span>
                  <p className="font-bold text-teal">{overallScore} / 100</p>
                </div>
                <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Matched Requirements</span>
                  <p className="font-bold text-emerald-700">
                    {targetRoleMatch.matched.length} of {targetRole.requiredSkills.length} Met
                  </p>
                </div>
                <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Actionable Gaps</span>
                  <p className="font-bold text-amber-600">
                    {targetRoleMatch.missing.length} Priority Deltas
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowGapModal(false)}
                className="w-full sm:w-auto rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGapModal(false)
                  setToastMessage({
                    type: 'success',
                    text: 'Skill Assessment payload is prepared for Module 3 (AI Skill Gap).',
                  })
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-accent-light"
              >
                <Check className="h-4 w-4" />
                Confirm Assessment Payload
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Add Custom Skill */}
      {showAddCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm animate-fade-up">
          <div className="relative max-w-md w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowAddCustomModal(false)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-navy-900">Add Custom Skill</h3>
            <p className="mt-1 text-xs text-slate-500">
              Add a specialized technology, tool, or methodology to your assessment matrix.
            </p>

            <form onSubmit={handleAddCustomSkillSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Skill / Technology Name
                </label>
                <input
                  type="text"
                  required
                  value={customSkillName}
                  onChange={(e) => setCustomSkillName(e.target.value)}
                  placeholder="e.g. GraphQL, Kubernetes, PySpark"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-navy-900 focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Target Domain Category
                </label>
                <select
                  value={customSkillCategory}
                  onChange={(e) => setCustomSkillCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-navy-900 focus:border-accent focus:outline-none"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Proficiency Level
                </label>
                <select
                  value={customSkillProficiency}
                  onChange={(e) => setCustomSkillProficiency(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-navy-900 focus:border-accent focus:outline-none"
                >
                  {PROFICIENCY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl} ({PROFICIENCY_META[lvl].percent}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddCustomModal(false)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
                >
                  <Plus className="h-4 w-4 text-accent" />
                  Add Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
