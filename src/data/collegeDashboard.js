export const collegeDashboard = {
  name: 'Malaviya National Institute of Technology',
  city: 'Jaipur',
  registeredStudents: 1248,
  activeCollaborations: 18,
  availableInternships: 42,
  ongoingProjects: 11,
  studentsByYear: [
    { year: '2nd Year', count: 312 },
    { year: '3rd Year', count: 418 },
    { year: '4th Year', count: 390 },
    { year: 'PG', count: 128 },
  ],
  collaborations: [
    { partner: 'Infosys Springboard', focus: 'Full-stack internships', status: 'Active' },
    { partner: 'Bosch India', focus: 'Embedded systems projects', status: 'Active' },
    { partner: 'Deloitte', focus: 'Analytics placements', status: 'Renewal due' },
  ],
  internships: [
    { role: 'Software Development Intern', company: 'Wipro', seats: 24 },
    { role: 'UX Research Intern', company: 'Razorpay', seats: 6 },
    { role: 'Operations Intern', company: 'Adani Group', seats: 10 },
  ],
  projects: [
    { title: 'Smart Campus Energy Audit', industry: 'Schneider Electric', students: 12 },
    { title: 'Rural Skill Mapping Pilot', industry: 'NASSCOM Foundation', students: 20 },
  ],
  requests: [
    { from: 'Mahindra & Mahindra', need: '12 mechanical internships for Oct cohort', time: '2 hours ago' },
    { from: 'Zoho', need: 'Campus drive for product engineering roles', time: 'Yesterday' },
    { from: 'ISRO Outreach', need: 'Student project mentors in aerospace', time: '2 days ago' },
  ],
}
