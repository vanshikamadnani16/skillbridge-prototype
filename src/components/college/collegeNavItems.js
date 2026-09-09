import {
  BarChart3,
  Briefcase,
  Building2,
  FileSpreadsheet,
  GraduationCap,
  Handshake,
  LayoutDashboard,
  Users,
} from 'lucide-react'

export const collegeNavItems = [
  { to: '/dashboard/college', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/dashboard/college/students', label: 'Students', icon: Users },
  { to: '/dashboard/college/skill-analytics', label: 'Skill Analytics', icon: BarChart3 },
  { to: '/dashboard/college/opportunities', label: 'Opportunities', icon: Briefcase },
  { to: '/dashboard/college/collaborations', label: 'Industry Collaborations', icon: Handshake },
  { to: '/dashboard/college/placements', label: 'Placements', icon: GraduationCap },
  { to: '/dashboard/college/reports', label: 'Reports', icon: FileSpreadsheet },
  { to: '/dashboard/college/profile', label: 'College Profile', icon: Building2 },
]
