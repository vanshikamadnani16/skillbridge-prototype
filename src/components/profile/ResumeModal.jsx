import {
  CheckCircle2,
  Code2,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Printer,
  Sparkles,
  X,
} from 'lucide-react'

export default function ResumeModal({ isOpen, onClose, profile }) {
  if (!isOpen || !profile) return null

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy-950/70 p-4 backdrop-blur-sm animate-fade-up">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-700/50 bg-navy-900 shadow-2xl">
        {/* Modal Toolbar */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-accent-light">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white">
                  {profile.resume?.fileName || `${(profile.name || 'Student').replace(/\s+/g, '_')}_Resume.pdf`}
                </h3>
                <span className="rounded-md bg-teal/20 px-2 py-0.5 text-xs font-semibold text-teal">
                  Verified PDF
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Size: {profile.resume?.fileSize || '1.2 MB'} · Updated: {profile.resume?.uploadedAt || 'Recently'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              title="Print Resume"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/15"
            >
              <Printer className="h-4 w-4" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={() => {
                alert(`Downloading ${profile.resume?.fileName || 'Student_Resume.pdf'}...`)
              }}
              title="Download Resume"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-accent-light"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Resume Document Viewer Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 sm:p-10 shadow-lg text-slate-800">
            {/* Document Header */}
            <div className="border-b border-slate-200 pb-6 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-900">
                    {profile.name || 'Student Name'}
                  </h1>
                  <p className="mt-1 text-base font-semibold text-accent">
                    {profile.degree || 'Degree'} in {profile.branch || 'Branch'} · {profile.yearOfStudy || 'Year'}
                  </p>
                </div>
                <div className="flex flex-col items-center sm:items-end text-xs text-slate-600 gap-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {profile.email || 'student@university.edu'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {profile.location || 'India'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-navy-900">
                    <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                    {profile.college || 'College Name'}
                  </span>
                </div>
              </div>
            </div>

            {/* Education Section */}
            <div className="mt-6">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-navy-900 border-b border-slate-200 pb-1.5">
                <GraduationCap className="h-4 w-4 text-accent" />
                Education & Academics
              </h2>
              <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-navy-900">{profile.college}</p>
                  <p className="text-sm text-slate-600">
                    {profile.degree} in {profile.branch} ({profile.yearOfStudy})
                  </p>
                  {profile.coursework && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Relevant Coursework:</span> {profile.coursework}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-lg bg-teal/10 px-2.5 py-1 text-xs font-bold text-teal">
                    CGPA: {profile.cgpa || 'N/A'} / 10.0
                  </span>
                  <p className="mt-1 text-xs text-slate-500">
                    Graduation: {profile.graduationYear || '2027'}
                  </p>
                </div>
              </div>
            </div>

            {/* Technical Skills Section */}
            <div className="mt-6">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-navy-900 border-b border-slate-200 pb-1.5">
                <Code2 className="h-4 w-4 text-accent" />
                Technical Skills & Proficiency
              </h2>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {profile.skills && profile.skills.length > 0 ? (
                  profile.skills.map((skill) => (
                    <div
                      key={skill.id || skill.name}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-navy-900">{skill.name}</span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-medium ${
                          skill.proficiency === 'Advanced'
                            ? 'bg-emerald-100 text-emerald-800'
                            : skill.proficiency === 'Intermediate'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {skill.proficiency}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No skills listed yet.</p>
                )}
              </div>
            </div>

            {/* Projects Portfolio */}
            <div className="mt-6">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-navy-900 border-b border-slate-200 pb-1.5">
                <Sparkles className="h-4 w-4 text-accent" />
                Projects & Practical Work
              </h2>
              <div className="mt-3 space-y-4">
                {profile.projects && profile.projects.length > 0 ? (
                  profile.projects.map((proj) => (
                    <div key={proj.id || proj.title} className="rounded-lg border border-slate-100 p-3.5 bg-slate-50/50">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-bold text-navy-900 text-sm">{proj.title}</h4>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            proj.status === 'Completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : proj.status === 'Ongoing'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {proj.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {proj.description}
                      </p>
                      {proj.technologies && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-slate-500">Tech Stack:</span>
                          {proj.technologies.split(',').map((tech) => (
                            <span
                              key={tech.trim()}
                              className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-navy-900"
                            >
                              {tech.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No projects added yet.</p>
                )}
              </div>
            </div>

            {/* Authenticity Footer */}
            <div className="mt-8 border-t border-dashed border-slate-200 pt-4 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
              <span className="flex items-center gap-1 text-teal font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                SkillBridge Verified Student Profile
              </span>
              <span>Generated for Smart India Hackathon Academia-Industry Portal</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end border-t border-white/10 px-6 py-3 bg-navy-950/40 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  )
}
