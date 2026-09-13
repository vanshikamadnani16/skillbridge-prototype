export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']

export const PROJECT_STATUSES = ['Ongoing', 'Completed', 'On hold']

export const YEAR_OF_STUDY_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate / Masters',
  'PhD / Research Scholar',
]

export const DEGREE_OPTIONS = [
  'B.Tech',
  'B.E.',
  'B.Sc',
  'BCA',
  'M.Tech',
  'MCA',
  'M.Sc',
  'Dual Degree (B.Tech + M.Tech)',
]

export const SUGGESTED_SKILLS = [
  'C++',
  'Java',
  'Python',
  'React',
  'SQL',
  'Data Structures',
  'Machine Learning',
  'TypeScript',
  'Node.js',
  'Tailwind CSS',
  'Docker',
  'Cloud Computing (AWS)',
  'System Design',
  'Next.js',
  'MongoDB',
  'Git & GitHub',
]

export const defaultStudentProfile = {
  name: 'Aarav Mehta',
  college: 'Malaviya National Institute of Technology, Jaipur',
  degree: 'B.Tech',
  branch: 'Computer Science and Engineering',
  yearOfStudy: '3rd Year',
  email: 'aarav.mehta@mnit.ac.in',
  location: 'Jaipur, Rajasthan',
  cgpa: '8.6',
  graduationYear: '2027',
  coursework: 'Data Structures, DBMS, Operating Systems, Machine Learning, Computer Networks, Algorithms',
  skills: [
    { id: 'skill-cpp', name: 'C++', proficiency: 'Advanced', status: 'verified', verified: true, assessmentCompleted: true, score: 86, percentage: 86, skillGaps: [], recommendations: [], category: 'programming' },
    { id: 'skill-java', name: 'Java', proficiency: 'Intermediate', status: 'assessment-required', verified: false, assessmentCompleted: false, score: null, percentage: null, skillGaps: [], recommendations: [], category: 'programming' },
    { id: 'skill-python', name: 'Python', proficiency: 'Intermediate', status: 'verified', verified: true, assessmentCompleted: true, score: 72, percentage: 72, skillGaps: ['OOP', 'File Handling'], recommendations: ['Classes and Objects', 'Inheritance and Polymorphism', 'Exception Handling', 'File Handling'], category: 'programming' },
    { id: 'skill-react', name: 'React', proficiency: 'Intermediate', status: 'assessment-required', verified: false, assessmentCompleted: false, score: null, percentage: null, skillGaps: [], recommendations: [], category: 'web-development' },
    { id: 'skill-sql', name: 'SQL', proficiency: 'Advanced', status: 'verified', verified: true, assessmentCompleted: true, score: 91, percentage: 91, skillGaps: [], recommendations: [], category: 'database' },
    { id: 'skill-dsa', name: 'Data Structures', proficiency: 'Advanced', status: 'verified', verified: true, assessmentCompleted: true, score: 90, percentage: 90, skillGaps: [], recommendations: [], category: 'dsa' },
    { id: 'skill-ml', name: 'Machine Learning', proficiency: 'Beginner', status: 'assessment-required', verified: false, assessmentCompleted: false, score: null, percentage: null, skillGaps: [], recommendations: [], category: 'ai-ml' },
  ],
  projects: [
    {
      id: 'project-1',
      title: 'Campus Placement Insight Dashboard',
      description: 'Visualises placement trends, department-wise CTC distribution, and skill gaps for institutional training & placement cells.',
      technologies: 'React, Recharts, Tailwind CSS, Vite',
      status: 'Completed',
    },
    {
      id: 'project-2',
      title: 'Resume Skill Extractor & Job Matcher',
      description: 'Parses student resumes with NLP tokenization to map technical skills directly against live internship requirements.',
      technologies: 'Python, Flask, Spacy, PostgreSQL',
      status: 'Ongoing',
    },
  ],
  resume: {
    fileName: 'Aarav_Mehta_Resume_2026.pdf',
    uploaded: true,
    fileSize: '1.2 MB',
    uploadedAt: '24 Aug 2026, 04:30 PM',
  },
}

export const proficiencyPercent = {
  Beginner: 25,
  Intermediate: 50,
  Advanced: 75,
  Expert: 100,
}

export const proficiencyBadgeColors = {
  Beginner: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/20',
  Intermediate: 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-500/20',
  Advanced: 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-500/20',
  Expert: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/20',
}

