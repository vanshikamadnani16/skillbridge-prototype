import { Route, Routes } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop.jsx'
import LandingPage from './pages/LandingPage.jsx'
import StudentDashboard from './pages/StudentDashboard.jsx'
import StudentProfile from './pages/StudentProfile.jsx'
import SkillAssessment from './pages/SkillAssessment.jsx'
import SkillGapAnalysis from './pages/SkillGapAnalysis.jsx'
import CollegeDashboard from './pages/CollegeDashboard.jsx'
import CollegeStudents from './pages/college/CollegeStudents.jsx'
import CollegeSkillAnalytics from './pages/college/CollegeSkillAnalytics.jsx'
import CollegeOpportunities from './pages/college/CollegeOpportunities.jsx'
import CollegeCollaborations from './pages/college/CollegeCollaborations.jsx'
import CollegePlacements from './pages/college/CollegePlacements.jsx'
import CollegeReports from './pages/college/CollegeReports.jsx'
import CollegeProfile from './pages/college/CollegeProfile.jsx'

import IndustryDashboard from './pages/industry/IndustryDashboard.jsx'
import IndustryProfile from './pages/industry/IndustryProfile.jsx'
import IndustryOpportunities from './pages/industry/IndustryOpportunities.jsx'
import IndustryCandidates from './pages/industry/IndustryCandidates.jsx'
import IndustryApplications from './pages/industry/IndustryApplications.jsx'
import IndustryCollaborations from './pages/industry/IndustryCollaborations.jsx'
import IndustryAnalytics from './pages/industry/IndustryAnalytics.jsx'
import IndustrySettings from './pages/industry/IndustrySettings.jsx'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        {/* Student Routes */}
        <Route path="/dashboard/student" element={<StudentDashboard />} />
        <Route path="/dashboard/student/profile" element={<StudentProfile />} />
        <Route path="/dashboard/student/assessment" element={<SkillAssessment />} />
        <Route path="/dashboard/student/skill-gap-analysis" element={<SkillGapAnalysis />} />
        
        {/* College / Academia Routes */}
        <Route path="/dashboard/college" element={<CollegeDashboard />} />
        <Route path="/dashboard/college/students" element={<CollegeStudents />} />
        <Route path="/dashboard/college/skill-analytics" element={<CollegeSkillAnalytics />} />
        <Route path="/dashboard/college/opportunities" element={<CollegeOpportunities />} />
        <Route path="/dashboard/college/collaborations" element={<CollegeCollaborations />} />
        <Route path="/dashboard/college/placements" element={<CollegePlacements />} />
        <Route path="/dashboard/college/reports" element={<CollegeReports />} />
        <Route path="/dashboard/college/profile" element={<CollegeProfile />} />

        {/* Industry / Recruiter Routes */}
        <Route path="/dashboard/industry" element={<IndustryDashboard />} />
        <Route path="/dashboard/industry/profile" element={<IndustryProfile />} />
        <Route path="/dashboard/industry/opportunities" element={<IndustryOpportunities />} />
        <Route path="/dashboard/industry/candidates" element={<IndustryCandidates />} />
        <Route path="/dashboard/industry/applications" element={<IndustryApplications />} />
        <Route path="/dashboard/industry/collaborations" element={<IndustryCollaborations />} />
        <Route path="/dashboard/industry/analytics" element={<IndustryAnalytics />} />
        <Route path="/dashboard/industry/settings" element={<IndustrySettings />} />
      </Routes>
    </>
  )
}
