import { Route, Routes } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop.jsx'
import LandingPage from './pages/LandingPage.jsx'
import StudentDashboard from './pages/StudentDashboard.jsx'
import StudentProfile from './pages/StudentProfile.jsx'
import SkillAssessment from './pages/SkillAssessment.jsx'
import SkillGapAnalysis from './pages/SkillGapAnalysis.jsx'
import CollegeDashboard from './pages/CollegeDashboard.jsx'
import IndustryDashboard from './pages/IndustryDashboard.jsx'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard/student" element={<StudentDashboard />} />
        <Route path="/dashboard/student/profile" element={<StudentProfile />} />
        <Route path="/dashboard/student/assessment" element={<SkillAssessment />} />
        <Route path="/dashboard/student/skill-gap-analysis" element={<SkillGapAnalysis />} />
        <Route path="/dashboard/college" element={<CollegeDashboard />} />
        <Route path="/dashboard/industry" element={<IndustryDashboard />} />
      </Routes>
    </>
  )
}
