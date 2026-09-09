import { useState } from 'react'
import {
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  Printer,
  Sparkles,
  X,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout.jsx'
import { collegeNavItems } from '../../components/college/collegeNavItems.js'
import { institutionalReportsList } from '../../data/collegeReportsData.js'

export default function CollegeReports() {
  const [reports] = useState(institutionalReportsList)
  const [selectedReport, setSelectedReport] = useState(null)
  const [generateModalReport, setGenerateModalReport] = useState(null)
  const [sessionYear, setSessionYear] = useState('2025-2026')
  const [departmentScope, setDepartmentScope] = useState('All Departments')
  const [toastMessage, setToastMessage] = useState('')

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const handleGenerateConfirm = () => {
    showToast(`Institutional report generated for Session ${sessionYear} (${departmentScope})!`)
    setGenerateModalReport(null)
  }

  return (
    <DashboardLayout roleLabel="College / Academia" navItems={collegeNavItems}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-fade-up">
          <Sparkles className="h-4 w-4 text-accent" />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Accreditation & Compliance (NAAC / NIRF / AICTE)
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Institutional Audit & Analytics Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Generate and inspect official institutional reports covering student outcomes, skill gaps, and industry MoUs.
          </p>
        </div>
      </section>

      {/* 4 Primary Institutional Reports Grid */}
      <section className="mt-6 grid gap-6 md:grid-cols-2">
        {reports.map((rep) => (
          <div
            key={rep.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            <div>
              {/* Category & Date */}
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
                  {rep.category}
                </span>
                <span className="text-xs text-slate-400">Updated: {rep.lastGenerated}</span>
              </div>

              {/* Title & Description */}
              <h3 className="mt-3 text-lg font-bold text-navy-900 leading-snug">
                {rep.title}
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                {rep.description}
              </p>

              {/* Key KPIs Snapshot */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-xl bg-slate-50 p-3">
                {rep.kpis.map((kpi) => (
                  <div key={kpi.label} className="text-center">
                    <p className="text-[10px] text-slate-500 font-medium">{kpi.label}</p>
                    <p className="mt-0.5 text-sm font-extrabold text-navy-900">{kpi.value}</p>
                  </div>
                ))}
              </div>

              {/* Executive Highlights */}
              <div className="mt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Highlights</p>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                  {rep.highlights.slice(0, 2).map((h, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-teal font-bold">✓</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-xs text-slate-400">{rep.generatedBy}</span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedReport(rep)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-navy-900 transition hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5 text-accent" />
                  View Report
                </button>
                <button
                  type="button"
                  onClick={() => setGenerateModalReport(rep)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-navy-800 shadow-2xs"
                >
                  <Download className="h-3.5 w-3.5 text-accent" />
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* VIEW REPORT MODAL */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedReport(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Report Header */}
            <div className="border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-accent/10 px-3 py-0.5 text-xs font-bold text-accent">
                  Official Institutional Document
                </span>
                <span className="text-xs text-slate-400">· {selectedReport.lastGenerated}</span>
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-navy-900">{selectedReport.title}</h2>
              <p className="mt-1 text-xs text-slate-500">
                Authorized by: {selectedReport.generatedBy} · Malaviya National Institute of Technology, Jaipur
              </p>
            </div>

            {/* KPIs */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {selectedReport.kpis.map((kpi) => (
                <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
                  <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                  <p className="mt-1 text-xl font-extrabold text-navy-900">{kpi.value}</p>
                </div>
              ))}
            </div>

            {/* Executive Highlights */}
            <div className="mt-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 p-4">
              <h4 className="font-bold text-indigo-900 text-xs uppercase tracking-wider">Executive Findings</h4>
              <ul className="mt-2 space-y-1.5 text-xs text-indigo-950">
                {selectedReport.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Table Breakdown (Department or Gap or Partner based on report) */}
            {selectedReport.departmentBreakdown && (
              <div className="mt-6">
                <h4 className="font-bold text-navy-900 text-sm">Department-wise Breakdown</h4>
                <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Dept</th>
                        <th className="p-3">Registered</th>
                        <th className="p-3">Placed</th>
                        <th className="p-3">Placement %</th>
                        <th className="p-3">Avg CTC</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {selectedReport.departmentBreakdown.map((r) => (
                        <tr key={r.dept}>
                          <td className="p-3 font-bold text-navy-900">{r.dept}</td>
                          <td className="p-3">{r.registered}</td>
                          <td className="p-3 font-bold text-emerald-700">{r.placed}</td>
                          <td className="p-3 font-bold">{r.rate}</td>
                          <td className="p-3 font-bold text-navy-900">{r.avgCtc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedReport.gapTable && (
              <div className="mt-6">
                <h4 className="font-bold text-navy-900 text-sm">Curriculum Deficit Diagnostic Table</h4>
                <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Skill Deficit Area</th>
                        <th className="p-3">Students Affected</th>
                        <th className="p-3">Gap Delta</th>
                        <th className="p-3">Urgency</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {selectedReport.gapTable.map((g) => (
                        <tr key={g.skill}>
                          <td className="p-3 font-bold text-navy-900">{g.skill}</td>
                          <td className="p-3 font-bold text-rose-600">{g.studentsAffected}</td>
                          <td className="p-3">{g.gapDelta}</td>
                          <td className="p-3 font-bold text-rose-700">{g.urgency}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedReport.partnerSummary && (
              <div className="mt-6">
                <h4 className="font-bold text-navy-900 text-sm">Active MoUs & Research Projects</h4>
                <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Industry Partner</th>
                        <th className="p-3">Focus Domain</th>
                        <th className="p-3">Grant Budget</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {selectedReport.partnerSummary.map((p) => (
                        <tr key={p.partner}>
                          <td className="p-3 font-bold text-navy-900">{p.partner}</td>
                          <td className="p-3">{p.area}</td>
                          <td className="p-3 font-bold">{p.grant}</td>
                          <td className="p-3 font-bold text-teal">{p.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedReport.stipendBands && (
              <div className="mt-6">
                <h4 className="font-bold text-navy-900 text-sm">Monthly Stipend Distribution</h4>
                <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Stipend Band</th>
                        <th className="p-3">Students Count</th>
                        <th className="p-3">Cohort Share</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {selectedReport.stipendBands.map((s) => (
                        <tr key={s.band}>
                          <td className="p-3 font-bold text-navy-900">{s.band}</td>
                          <td className="p-3 font-bold">{s.count}</td>
                          <td className="p-3 text-slate-500">{s.share}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  window.print()
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5 text-slate-500" />
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast(`Official document downloaded (${selectedReport.fileSize})!`)
                  setSelectedReport(null)
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2 text-xs font-bold text-white hover:bg-accent-light shadow-sm"
              >
                <Download className="h-3.5 w-3.5" />
                Export Verified PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GENERATE REPORT MODAL */}
      {generateModalReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setGenerateModalReport(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-extrabold text-navy-900">Compile Custom Report</h3>
            <p className="text-xs text-slate-500 mt-1">{generateModalReport.title}</p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-navy-900">Academic Session / Cycle</label>
                <select
                  value={sessionYear}
                  onChange={(e) => setSessionYear(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                >
                  <option value="2025-2026">2025 - 2026 (Current Academic Year)</option>
                  <option value="2024-2025">2024 - 2025 (Previous Cycle)</option>
                  <option value="2023-2024">2023 - 2024 (Historical)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900">Department Scope</label>
                <select
                  value={departmentScope}
                  onChange={(e) => setDepartmentScope(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 focus:border-accent focus:outline-hidden"
                >
                  <option value="All Departments">All Engineering Departments (Institutional)</option>
                  <option value="Computer Science (CSE)">Computer Science & Engineering</option>
                  <option value="Information Technology (IT)">Information Technology</option>
                  <option value="Electronics (ECE)">Electronics & Communication</option>
                  <option value="Electrical (EE)">Electrical Engineering</option>
                  <option value="Mechanical (ME)">Mechanical Engineering</option>
                </select>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <p className="font-semibold text-navy-900">Output Format:</p>
                <p className="mt-0.5">Accreditation-Compliant PDF & CSV Data Ledger with Digital Sign-off stamp.</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setGenerateModalReport(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGenerateConfirm}
                className="rounded-xl bg-navy-900 px-5 py-2 text-xs font-bold text-white hover:bg-navy-800 shadow-sm"
              >
                Generate & Export
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
